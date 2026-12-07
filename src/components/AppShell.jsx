import { Link, Outlet, useNavigate, useRouter, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  CalendarDays,
  Coins,
  Gamepad2,
  Home as HomeIcon,
  Layers,
  LogOut,
  MessageCircle,
  Moon,
  PawPrint,
  PieChart,
  PiggyBank,
  ReceiptText,
  Repeat,
  ScanLine,
  Settings,
  Store,
  Sun,
  Target,
  Wallet,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { DailyRewardDialog } from "@/components/DailyRewardDialog";
import { Penguin } from "@/components/Penguin";
import { PullToRefresh } from "@/components/PullToRefresh";
import { RunningPenguin } from "@/components/pet/RunningPenguin";
import { useAuth } from "@/lib/AuthContext";
import { useFinance } from "@/lib/useFinance";
import { useTheme } from "@/lib/ThemeProvider";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

// One-tap dark/light switch. Sun shows in light mode (tap for dark), moon in
// dark mode (tap for light).
function ThemeToggle() {
  const { resolved, toggle } = useTheme();
  const dark = resolved === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      {dark ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
    </button>
  );
}

const NAV = [
  { label: "Home", to: "/", icon: HomeIcon },
  { label: "Transactions", to: "/transactions", icon: ReceiptText },
  { label: "Scan", to: "/scan", icon: ScanLine },
  { label: "Budget", to: "/budget", icon: Wallet },
  { label: "Savings", to: "/savings", icon: PiggyBank },
  { label: "Savings pots", to: "/pots", icon: Layers },
  { label: "Subscriptions", to: "/subscriptions", icon: Repeat },
  { label: "Calendar", to: "/calendar", icon: CalendarDays },
  { label: "Insights", to: "/insights", icon: PieChart },
  { label: "Companion", to: "/companion", icon: MessageCircle },
  { label: "My pet", to: "/pet", icon: PawPrint },
  { label: "Pet shop", to: "/pet/shop", icon: Store },
];

const TABS = [
  { key: "home", label: "Home", to: "/", icon: HomeIcon },
  { key: "transactions", label: "History", to: "/transactions", icon: ReceiptText },
  { key: "scan", label: "Scan", to: "/scan", icon: ScanLine, center: true },
  { key: "savings", label: "Savings", to: "/savings", icon: PiggyBank },
  { key: "pet", label: "Pet", to: "/pet", icon: PawPrint },
];

const tabKeyFor = (pathname) => {
  if (pathname.startsWith("/transactions")) return "transactions";
  if (pathname.startsWith("/scan")) return "scan";
  if (pathname.startsWith("/savings") || pathname.startsWith("/budget")) return "savings";
  if (pathname.startsWith("/pet")) return "pet";
  return "home";
};

const isActive = (pathname, to) =>
  to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);

export function AppShell() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { logout } = useAuth();
  const isMobile = useIsMobile();
  const reduced = useReducedMotion();
  const lastRoute = useRef({});
  const { profile } = useFinance();
  const liveCoins = profile?.coins ?? 0;

  useEffect(() => {
    lastRoute.current[tabKeyFor(pathname)] = pathname;
  }, [pathname]);

  // A member who has not finished onboarding is taken there once their profile loads.
  useEffect(() => {
    if (profile && profile.onboarding_complete === false && pathname !== "/onboarding") {
      navigate({ to: "/onboarding", replace: true });
    }
  }, [profile, pathname, navigate]);

  const refresh = async () => {
    await Promise.all([queryClient.invalidateQueries(), router.invalidate()]);
  };

  const onTab = (tab) => {
    const active = tabKeyFor(pathname);
    if (active === tab.key) {
      navigate({ to: tab.to, replace: true });
      return;
    }
    navigate({ to: lastRoute.current[tab.key] || tab.to });
  };

  if (pathname === "/onboarding") return <Outlet />;

  return (
    <div className="min-h-screen bg-background">
      <DailyRewardDialog />
      <RunningPenguin />
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-card px-4 py-6 lg:flex">
        <Link to="/" className="flex items-center gap-3 px-2">
          <Penguin className="h-11 w-11" />
          <span className="font-display text-2xl font-semibold tracking-tight">penglowy</span>
        </Link>
        <nav className="mt-8 flex-1 space-y-1 overflow-y-auto scroll-contain">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm font-semibold transition-colors",
                isActive(pathname, item.to)
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-4 space-y-1 border-t border-border pt-4">
          <Link
            to="/settings"
            className="flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
            Account settings
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex min-h-11 w-full items-center gap-3 rounded-2xl px-3 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <LogOut className="h-5 w-5" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        {/* Desktop top-right corner: theme switch floats above the page. */}
        <div className="fixed right-4 top-4 z-40 hidden lg:block">
          <div className="rounded-full border border-border bg-card/90 shadow-sm backdrop-blur">
            <ThemeToggle />
          </div>
        </div>
        <header className="safe-top sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between px-4 py-2.5">
            <Link to="/" className="flex items-center gap-2">
              <Penguin className="h-9 w-9" />
              <span className="font-display text-xl font-semibold tracking-tight">penglowy</span>
            </Link>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex h-11 items-center gap-1.5 rounded-full bg-brand-butter/80 px-3 text-sm font-bold text-foreground">
                <Coins className="h-4 w-4" aria-hidden="true" />
                {liveCoins}
              </span>
              <ThemeToggle />
              <Link
                to="/settings"
                aria-label="Account settings"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <Settings className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 pb-32 pt-4 lg:px-8 lg:pb-12 lg:pt-8">
          <PullToRefresh onRefresh={refresh} disabled={pathname === "/companion"}>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={pathname}
                initial={isMobile && !reduced ? { opacity: 0, x: 24 } : false}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </PullToRefresh>
        </main>
      </div>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-md items-stretch justify-between px-1">
          {TABS.map((tab) => {
            const active = tabKeyFor(pathname) === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onTab(tab)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[3.25rem] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-semibold transition-colors",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                    active && "bg-accent",
                    tab.center && "bg-brand-pink/70 text-foreground",
                  )}
                >
                  <tab.icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default AppShell;