import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Coins, Flame } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Penguin } from "@/components/Penguin";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/AuthContext";
import { outfitIds } from "@/lib/petItems";
import { petStage } from "@/lib/petProgress";
import { claimDailyReward } from "@/lib/server-fns";
import { useFinance } from "@/lib/useFinance";

const rows = (result) => (Array.isArray(result) ? result : result?.items ?? []);
const MILESTONE_DAYS = [7, 14, 30];

// Claims the once-a-day login reward and celebrates it. The server decides
// whether today was already claimed, so a second visit never pays twice.
export function DailyRewardDialog() {
  const { user } = useAuth();
  const { profile, reload } = useFinance();
  const claim = useServerFn(claimDailyReward);
  const [reward, setReward] = useState(null);
  const [open, setOpen] = useState(false);
  const checked = useRef(false);

  const historyQuery = useQuery({
    queryKey: ["login-rewards", user?.id],
    queryFn: async () => rows(await base44.entities.LoginReward.list({ sort: "-date_key", limit: 7 })),
    enabled: !!user && open,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (!user || checked.current) return;
    checked.current = true;
    const stamp = `penglowy-reward-${user.id}`;
    const today = new Date().toDateString();
    try {
      if (window.sessionStorage.getItem(stamp) === today) return;
      window.sessionStorage.setItem(stamp, today);
    } catch {
      // Private mode without storage: the server still refuses a second claim.
    }
    claim({ data: { timezone: Intl.DateTimeFormat().resolvedOptions().timeZone } })
      .then((result) => {
        if (result?.claimed) {
          setReward(result);
          setOpen(true);
          reload();
        }
      })
      .catch(() => {});
  }, [user, claim, reload]);

  const petName = profile?.pet_name || "Mochi";
  const history = historyQuery.data ?? [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90vh] overflow-y-auto scroll-contain">
        <DialogHeader>
          <DialogTitle>{petName} left you a gift!</DialogTitle>
          <DialogDescription>Your first visit today earned you coins.</DialogDescription>
        </DialogHeader>

        <div className="text-center">
          <span className="pet-pop mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-brand-butter/70 p-1.5">
            <Penguin outfit={outfitIds(profile?.equipped)} variant={profile?.pet_variant} stage={petStage(profile?.pet_level).id} className="h-full w-full" title={petName} />
          </span>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-butter/80 px-4 py-1.5 font-display text-lg font-bold">
            <Coins className="h-5 w-5" aria-hidden="true" /> +{reward?.coins || 0} coins
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {reward?.milestone
              ? `${reward.milestone}-day streak bonus included. ${petName} is doing a little dance.`
              : `Day ${reward?.streak || 1} of your login streak. Come back tomorrow for more.`}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-sm font-bold">
            <Flame className="h-4 w-4" aria-hidden="true" /> {reward?.streak || 0} day streak · best {reward?.longest || 0}
          </p>
        </div>

        <div className="rounded-2xl bg-muted/60 p-3">
          <p className="text-xs font-bold text-muted-foreground">Recent rewards</p>
          {history.length === 0 ? (
            <p className="mt-1 text-sm text-muted-foreground">Today is your first one.</p>
          ) : (
            <ul className="mt-1 space-y-1">
              {history.map((item) => (
                <li key={item.id} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {new Date(item.date_key).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} · day {item.streak}
                  </span>
                  <span className="font-bold tabular">+{item.coins}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-xs text-muted-foreground">
            Streak bonuses land on days {MILESTONE_DAYS.join(", ")}.
          </p>
        </div>

        <Button onClick={() => setOpen(false)} className="h-12 w-full rounded-full text-sm font-bold">
          Lovely, thanks {petName}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

export default DailyRewardDialog;