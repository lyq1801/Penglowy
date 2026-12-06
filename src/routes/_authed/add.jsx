import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BackHeader } from "@/components/BackHeader";
import { TransactionForm } from "@/components/TransactionForm";

export const Route = createFileRoute("/_authed/add")({
  head: () => ({ meta: [{ title: "Add transaction · Penglowy" }] }),
  component: AddPage,
});

function AddPage() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-xl">
      <BackHeader title="Add transaction" />
      <div className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
        <TransactionForm onSaved={() => navigate({ to: "/transactions" })} />
      </div>
    </div>
  );
}