import { useNavigate, useRouter } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

// Sub-page header: a 44px back target that walks the router history and falls
// back to the dashboard. The tab roots keep the brand logo instead.
export function BackHeader({ title, action }) {
  const router = useRouter();
  const navigate = useNavigate();

  const goBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.history.back();
    } else {
      navigate({ to: "/" });
    }
  };

  return (
    <>
      <div className="mb-4 flex items-center gap-2 lg:hidden">
        <button
          type="button"
          onClick={goBack}
          aria-label="Go back"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <h1 className="min-w-0 flex-1 truncate font-display text-lg font-bold">{title}</h1>
        {action}
      </div>
      <div className="mb-5 hidden items-center justify-between gap-3 lg:flex">
        <h1 className="font-display text-2xl font-bold tracking-tight">{title}</h1>
        {action}
      </div>
    </>
  );
}

export default BackHeader;