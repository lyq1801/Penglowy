import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Send, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { BackHeader } from "@/components/BackHeader";
import { Penguin } from "@/components/Penguin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildContext } from "@/lib/aiContext";
import { detectBehaviour, predictMonth, summarize } from "@/lib/analytics";
import { outfitIds } from "@/lib/petItems";
import { petStage } from "@/lib/petProgress";
import { askCompanion } from "@/lib/server-fns";
import { useCompanion, useFinance } from "@/lib/useFinance";

export const Route = createFileRoute("/_authed/companion")({
  head: () => ({ meta: [{ title: "Companion · Penglowy" }] }),
  component: CompanionPage,
});

const SUGGESTIONS = [
  "Where did most of my money go this month?",
  "How much can I spend today?",
  "How can I save RM200 next month?",
  "Why did I spend more this week?",
  "Can I afford RM80 of shopping?",
];

function CompanionPage() {
  const { profile, transactions } = useFinance();
  const { messages, isLoading, append, clear } = useCompanion();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const bottom = useRef(null);
  const runAsk = useServerFn(askCompanion);

  const petName = profile?.pet_name || "Mochi";
  const outfit = outfitIds(profile?.equipped);
  const variant = profile?.pet_variant;
  const stage = petStage(profile?.pet_level).id;
  const petAvatar = (
    <span className="mb-0.5 shrink-0 rounded-full bg-brand-lavender/60 p-1">
      <Penguin outfit={outfit} variant={variant} stage={stage} className="h-7 w-7" title={petName} />
    </span>
  );

  const summary = summarize(transactions, profile);
  const prediction = predictMonth(summary);
  const behaviour = detectBehaviour(transactions);
  const context = useMemo(
    () => buildContext({ profile, summary, prediction, behaviour }),
    [profile, summary, prediction, behaviour],
  );

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [messages.length, busy]);

  async function send(question) {
    const clean = question.trim();
    if (!clean || busy) return;
    setText("");
    setBusy(true);
    const optimistic = { id: `local-${Date.now()}`, role: "user", content: clean };
    append(optimistic);
    try {
      await base44.entities.ChatMessage.create({ role: "user", content: clean });
      const result = await runAsk({ data: { question: clean, context } });
      const answer = result?.answer || "I could not read that just now. Try asking again.";
      await base44.entities.ChatMessage.create({ role: "assistant", content: answer });
      append({ id: `local-a-${Date.now()}`, role: "assistant", content: answer });
    } catch {
      append({ id: `local-e-${Date.now()}`, role: "assistant", content: "Something went wrong reaching your figures. Please try again." });
      toast.error("The companion could not answer just now");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-19rem)] min-h-[20rem] max-w-3xl flex-col lg:h-[calc(100vh-6rem)] lg:min-h-0">
      <BackHeader
        title="Money companion"
        action={
          <button
            type="button"
            onClick={async () => {
              await clear();
              toast.success("Conversation cleared");
            }}
            className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
          </button>
        }
      />

      <div className="scroll-contain flex-1 space-y-3 overflow-y-auto rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
        {isLoading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Waking up your companion…</p>
        ) : messages.length === 0 ? (
          <div className="py-4 text-center">
            <span className="pet-pop mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-brand-lavender/60 p-1.5">
              <Penguin outfit={outfit} variant={variant} stage={stage} className="h-full w-full" title={`${petName} the penguin`} />
            </span>
            <p className="mt-3 text-base font-bold">Ask {petName} anything about your money</p>
            <p className="mt-1 text-sm text-muted-foreground">I read your own records before I answer.</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-end gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {message.role !== "user" && petAvatar}
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                }`}
              >
                {message.content}
              </div>
            </div>
          ))
        )}
        {busy && (
          <div className="flex items-end justify-start gap-2">
            {petAvatar}
            <div className="flex items-center gap-2 rounded-2xl bg-muted px-4 py-2.5 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Thinking with your numbers…
            </div>
          </div>
        )}
        <div ref={bottom} />
      </div>

      <div className="mt-3">
        <div className="flex gap-2 overflow-x-auto pb-2 scroll-contain">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => send(suggestion)}
              className="min-h-11 shrink-0 rounded-full border border-border bg-card px-3 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              {suggestion}
            </button>
          ))}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            send(text);
          }}
          className="flex gap-2"
        >
          <Input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Ask about your spending…"
            className="h-12 rounded-full text-base"
            aria-label="Ask your companion"
          />
          <Button type="submit" disabled={busy || !text.trim()} className="h-12 w-12 shrink-0 rounded-full p-0" aria-label="Send question">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
          </Button>
        </form>
      </div>
    </div>
  );
}