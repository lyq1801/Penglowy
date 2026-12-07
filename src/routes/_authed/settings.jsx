import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, LogOut, Monitor, Moon, Sun, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { BackHeader } from "@/components/BackHeader";
import { Penguin } from "@/components/Penguin";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/AuthContext";
import { COLOUR_THEMES, useTheme } from "@/lib/ThemeProvider";
import { deleteAccount } from "@/lib/server-fns";
import { useFinance } from "@/lib/useFinance";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/settings")({
  head: () => ({ meta: [{ title: "Account · Penglowy" }] }),
  component: SettingsPage,
});

const THEMES = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Monitor },
];

// Companion scarf colour templates — the same choices as onboarding.
const COMPANION_COLOURS = [
  { id: "classic", label: "Charcoal", blurb: "Classic scarf, cozy soul." },
  { id: "mint", label: "Minty", blurb: "Fresh and full of plans." },
  { id: "lavender", label: "Lilac", blurb: "Dreamy but diligent." },
];

function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, setTheme, colour, setColourTheme } = useTheme();
  const { profile, updateProfile } = useFinance();
  const runDelete = useServerFn(deleteAccount);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const setCompanionColour = async (variant) => {
    if (!profile || profile.pet_variant === variant) return;
    try {
      await updateProfile({ pet_variant: variant });
      toast.success("Your penguin has a new scarf!");
    } catch {
      toast.error("Could not update the scarf colour. Try again.");
    }
  };

  const removeAccount = async () => {
    setBusy(true);
    setError("");
    try {
      await runDelete();
      try {
        await base44.auth.logout(window.location.origin + "/login");
      } catch {
        window.location.href = "/login";
      }
    } catch {
      setError("We could not delete your account just now. Please try again.");
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <BackHeader title="Account" />

      <div className="space-y-4">
        <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
          <h2 className="text-base font-bold">Signed in as</h2>
          <p className="mt-1 text-sm text-muted-foreground">{user?.email}</p>
          {user?.full_name && <p className="text-sm font-semibold">{user.full_name}</p>}
          <Button variant="outline" onClick={logout} className="mt-4 h-11 rounded-full px-4 text-sm font-bold">
            <LogOut className="mr-1.5 h-4 w-4" aria-hidden="true" /> Sign out
          </Button>
        </section>

        <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
          <h2 className="text-base font-bold">Appearance</h2>
          <p className="mt-1 text-sm text-muted-foreground">Follow your device, or pick a look.</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {THEMES.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setTheme(option.id)}
                aria-pressed={theme === option.id}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl border text-xs font-bold transition-colors",
                  theme === option.id ? "border-primary bg-accent" : "border-border bg-background text-muted-foreground",
                )}
              >
                <option.icon className="h-4 w-4" aria-hidden="true" />
                {option.label}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
          <h2 className="text-base font-bold">Colour theme</h2>
          <p className="mt-1 text-sm text-muted-foreground">Pick the palette for the whole website. Works with both light and dark mode.</p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {COLOUR_THEMES.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setColourTheme(option.id)}
                aria-pressed={colour === option.id}
                className={cn(
                  "flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border p-3 text-xs font-bold transition-colors",
                  colour === option.id ? "border-primary bg-accent text-foreground" : "border-border bg-background text-muted-foreground",
                )}
              >
                <span className="flex gap-1">
                  {option.swatch.map((shade) => (
                    <span key={shade} className="h-5 w-5 rounded-full border border-border/60" style={{ backgroundColor: shade }} aria-hidden="true" />
                  ))}
                </span>
                {option.label}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
          <h2 className="text-base font-bold">Companion colour</h2>
          <p className="mt-1 text-sm text-muted-foreground">Pick your penguin's scarf template. It changes everywhere your penguin appears.</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {COMPANION_COLOURS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setCompanionColour(option.id)}
                aria-pressed={profile?.pet_variant === option.id}
                className={cn(
                  "flex min-h-[8.5rem] flex-col items-center justify-center gap-1.5 rounded-2xl border p-2 text-center transition-colors",
                  profile?.pet_variant === option.id ? "border-primary bg-accent" : "border-border bg-background text-muted-foreground",
                )}
              >
                <Penguin variant={option.id} className="h-20 w-20" title={`${option.label} scarf`} />
                <span className="text-sm font-bold text-foreground">{option.label}</span>
                <span className="text-[11px] leading-tight">{option.blurb}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-[var(--radius)] border border-destructive/40 bg-card p-5 shadow-sm">
          <h2 className="text-base font-bold">Delete account</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            This removes your transactions, budgets, profile, your penguin's level, bond and coins, and your chat history. It cannot
            be undone.
          </p>
          {error && <p className="mt-2 text-sm font-semibold text-destructive">{error}</p>}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" disabled={busy} className="mt-4 h-11 rounded-full px-4 text-sm font-bold">
                {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" /> : <Trash2 className="mr-1.5 h-4 w-4" aria-hidden="true" />}
                Delete my account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                <AlertDialogDescription>
                  Everything you recorded in Penglowy will be erased: all transactions, your budget and savings goal, your profile,
                  your penguin's level, bond and coins, and your conversation history. This is permanent and cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep my account</AlertDialogCancel>
                <AlertDialogAction onClick={removeAccount}>Yes, delete everything</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </section>

        <p className="pb-2 text-center text-xs text-muted-foreground">Penglowy · your money, your goals, your little companion.</p>
      </div>
    </div>
  );
}