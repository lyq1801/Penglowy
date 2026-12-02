import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Keyboard, ScanLine } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { BackHeader } from "@/components/BackHeader";
import { ImagePicker } from "@/components/scan/ImagePicker";
import { ReceiptReview } from "@/components/split/ReceiptReview";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/AuthContext";
import { useFinance } from "@/lib/useFinance";
import { createBill, scanSplitReceipt } from "@/lib/split-fns";

export const Route = createFileRoute("/_authed/split/new")({
  head: () => ({ meta: [{ title: "New split · Penglowy" }] }),
  component: NewSplitPage,
});

function NewSplitPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile } = useFinance();
  const scan = useServerFn(scanSplitReceipt);
  const create = useServerFn(createBill);

  const [stage, setStage] = useState("pick");
  const [preview, setPreview] = useState(null);
  const [draft, setDraft] = useState(null);
  const [draftKey, setDraftKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const previewRef = useRef(null);

  const currency = profile?.currency || "MYR";
  const organiserName = profile?.display_name || user?.full_name || "";

  const clearPreview = () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    setPreview(null);
  };

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  function review(next) {
    setDraft(next);
    setDraftKey((key) => key + 1);
    setStage("review");
  }

  async function handleFile(file) {
    setError("");
    clearPreview();
    const url = URL.createObjectURL(file);
    previewRef.current = url;
    setPreview(url);
    setBusy(true);
    let uploaded = false;
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      uploaded = true;
      const fields = await scan({ data: { fileUrl: file_uri } });
      review({
        restaurant: fields?.restaurant || "",
        items: Array.isArray(fields?.items) ? fields.items : [],
        service_charge: fields?.service_charge || 0,
        tax: fields?.tax || 0,
        discount: fields?.discount || 0,
        total: fields?.total || 0,
        receiptUri: file_uri,
      });
    } catch {
      setError(
        uploaded
          ? "We could not read that receipt. Try a clearer photo, or type the items in yourself."
          : "We could not upload that photo. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleCreate(payload) {
    setBusy(true);
    try {
      const result = await create({ data: payload });
      toast.success("Bill created. Share the link with your friends.");
      navigate({ to: "/split/$billId", params: { billId: result.billId } });
    } catch {
      setError("We could not create that bill. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <BackHeader
        title="New split"
        action={
          stage === "review" ? (
            <button
              type="button"
              onClick={() => setStage("pick")}
              className="min-h-11 rounded-full px-3 text-sm font-bold text-muted-foreground underline"
            >
              Rescan
            </button>
          ) : null
        }
      />

      {stage === "pick" ? (
        <div className="space-y-4">
          <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-pink/60">
                <ScanLine className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold">Snap the receipt</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  We read the items, service charge, tax and total. You check everything before it is saved.
                </p>
              </div>
            </div>
            <div className="mt-4">
              <ImagePicker preview={preview} busy={busy} onFile={handleFile} onClear={clearPreview} />
            </div>
            {error && <p className="mt-3 text-sm font-semibold text-destructive">{error}</p>}
          </section>

          <section className="rounded-[var(--radius)] border border-border bg-card p-5 text-center shadow-sm">
            <p className="text-sm text-muted-foreground">No receipt to scan?</p>
            <Button
              variant="outline"
              onClick={() => review({ restaurant: "", items: [], total: 0 })}
              className="mt-2 h-11 rounded-full px-5 text-sm font-bold"
            >
              <Keyboard className="h-4 w-4" aria-hidden="true" /> Type it in myself
            </Button>
          </section>
        </div>
      ) : (
        <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
          <h2 className="mb-1 font-display text-base font-bold">Check the receipt</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Fix anything we misread. This is the only place the figures can change before friends join.
          </p>
          <ReceiptReview
            key={draftKey}
            draft={draft}
            currency={currency}
            organiserName={organiserName}
            busy={busy}
            onCreate={handleCreate}
          />
          {error && <p className="mt-3 text-sm font-semibold text-destructive">{error}</p>}
        </section>
      )}
    </div>
  );
}