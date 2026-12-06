import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Penguin } from "@/components/Penguin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CURRENCIES, symbolFor } from "@/lib/finance";
import { useFinance } from "@/lib/useFinance";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/onboarding")({
  head: () => ({ meta: [{ title: "Welcome to Penglowy" }] }),
  component: OnboardingPage,
});

const COMPANIONS = [
  { variant: "classic", name: "Charcoal", blurb: "Classic scarf, cozy soul." },
  { variant: "mint", name: "Minty", blurb: "Fresh and full of plans." },
  { variant: "lavender", name: "Lilac", blurb: "Dreamy but diligent." },
];

function OnboardingPage() {
  const { profile, updateProfile } = useFinance();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("MYR");
  const [income, setIncome] = useState("");
  const [petName, setPetName] = useState("Mochi");
  const [variant, setVariant] = useState("classic");
  const [budget, setBudget] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setName(profile.display_name || "");
    setCurrency(profile.currency || "MYR");
    setIncome(profile.monthly_income ? String(profile.monthly_income) : "");
    setPetName(profile.pet_name || "Mochi");
    setVariant(profile.pet_variant || "classic");
    setBudget(profile.monthly_budget ? String(profile.monthly_budget) : "");
  }, [profile?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function finish() {
    setBusy(true);
    try {
      await updateProfile({
        display_name: name.trim() || "Friend",
        currency,
        monthly_income: Number(income) || 0,
        pet_name: petName.trim() || "Mochi",
        pet_variant: variant,
        monthly_budget: Number(budget) || 0,
        onboarding_complete: true,
      });
      toast.success(`${petName.trim() || "Mochi"} is ready to grow with you`);
      navigate({ to: "/", replace: true });
    } catch {
      toast.error("Could not save your setup. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="safe-top safe-bottom safe-x mx-auto flex min-h-screen w-full max-w-lg flex-col px-4 py-8">
      <div className="mb-6 flex items-center gap-2">
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className={cn("h-1.5 flex-1 rounded-full", index <= step ? "bg-primary" : "bg-muted")}
            aria-hidden="true"
          />
        ))}
      </div>

      <div className="flex-1">
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-3xl font-bold">Let's set things up</h1>
              <p className="mt-1 text-sm text-muted-foreground">A few details so your money makes sense.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ob-name">What should we call you?</Label>
              <Input id="ob-name" value={name} onChange={(event) => setName(event.target.value)} className="h-12 rounded-2xl" placeholder="Your name" />
            </div>
            <div className="space-y-2">
              <Label>Currency</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger className="h-12 w-full rounded-2xl border-input bg-background text-left text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((option) => (
                    <SelectItem key={option.code} value={option.code} className="py-3 text-sm">
                      {option.code} ({option.symbol})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ob-income">Monthly income or allowance (optional)</Label>
              <Input
                id="ob-income"
                inputMode="decimal"
                value={income}
                onChange={(event) => setIncome(event.target.value)}
                className="h-12 rounded-2xl"
                placeholder={`${symbolFor(currency)} 0.00`}
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-3xl font-bold">Choose your companion</h1>
              <p className="mt-1 text-sm text-muted-foreground">They grow as your habits do. You can rename them any time.</p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {COMPANIONS.map((option) => (
                <button
                  key={option.variant}
                  type="button"
                  onClick={() => setVariant(option.variant)}
                  aria-pressed={variant === option.variant}
                  className={cn(
                    "flex min-h-[8.5rem] flex-col items-center justify-center gap-1 rounded-2xl border p-2 text-center transition-colors",
                    variant === option.variant ? "border-primary bg-accent" : "border-border bg-card",
                  )}
                >
                  <Penguin variant={option.variant} className="h-20 w-20" />
                  <span className="text-sm font-bold">{option.name}</span>
                </button>
              ))}
            </div>
            <div className="space-y-2">
              <Label htmlFor="ob-pet">Name your penguin</Label>
              <Input id="ob-pet" value={petName} onChange={(event) => setPetName(event.target.value)} className="h-12 rounded-2xl" maxLength={20} />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-3xl font-bold">Set your first budget</h1>
              <p className="mt-1 text-sm text-muted-foreground">You can skip this and set it later in Budget.</p>
            </div>
            <div className="flex justify-center rounded-3xl bg-brand-lavender/50 p-4">
              <Penguin variant={variant} className="h-32 w-32" title={`${petName} the penguin`} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ob-budget">Monthly spending limit</Label>
              <Input
                id="ob-budget"
                inputMode="decimal"
                value={budget}
                onChange={(event) => setBudget(event.target.value)}
                className="h-14 rounded-2xl font-display text-2xl font-bold"
                placeholder={`${symbolFor(currency)} 0.00`}
              />
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 flex gap-2">
        {step > 0 && (
          <Button variant="outline" onClick={() => setStep(step - 1)} className="h-12 flex-1 rounded-full text-sm font-bold">
            Back
          </Button>
        )}
        {step < 2 ? (
          <Button onClick={() => setStep(step + 1)} className="h-12 flex-[2] rounded-full text-sm font-bold">
            Continue
          </Button>
        ) : (
          <>
            <Button variant="outline" onClick={finish} disabled={busy} className="h-12 flex-1 rounded-full text-sm font-bold">
              Skip
            </Button>
            <Button onClick={finish} disabled={busy} className="h-12 flex-[2] rounded-full text-sm font-bold">
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              Start tracking
            </Button>
          </>
        )}
      </div>
    </div>
  );
}