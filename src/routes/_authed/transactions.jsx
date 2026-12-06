import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronRight, Plus, Search, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { CategoryIcon } from "@/components/CategoryIcon";
import { TransactionForm } from "@/components/TransactionForm";
import { TransactionRow } from "@/components/TransactionRow";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/lib/AuthContext";
import { CATEGORIES, categoriesFor, formatMoney } from "@/lib/finance";
import { useCategories } from "@/lib/useCategories";
import { financeKey, useFinance } from "@/lib/useFinance";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/transactions")({
  head: () => ({ meta: [{ title: "Transactions · Penglowy" }] }),
  component: TransactionsPage,
});

function TransactionsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { profile, transactions, reload, isLoading } = useFinance();
  const { custom } = useCategories();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");
  const [month, setMonth] = useState("");
  const [editing, setEditing] = useState(null);
  const currency = profile?.currency || "MYR";
  const key = financeKey(user?.id);

  const filtered = transactions.filter((tx) => {
    if (type !== "all" && tx.type !== type) return false;
    if (category !== "all" && tx.category !== category) return false;
    if (month && !String(tx.date || "").startsWith(month)) return false;
    if (query) {
      const needle = query.toLowerCase();
      return `${tx.description || ""} ${tx.merchant || ""} ${tx.category || ""}`.toLowerCase().includes(needle);
    }
    return true;
  });

  const totals = filtered.reduce(
    (acc, tx) => {
      if (tx.type === "income") acc.income += Number(tx.amount) || 0;
      else acc.expense += Number(tx.amount) || 0;
      return acc;
    },
    { income: 0, expense: 0 },
  );

  async function removeTransaction(tx) {
    queryClient.setQueryData(key, (old) =>
      old ? { ...old, transactions: old.transactions.filter((item) => item.id !== tx.id) } : old,
    );
    try {
      await base44.entities.Transaction.delete(tx.id);
      toast.success("Transaction deleted");
      await reload();
    } catch {
      toast.error("Could not delete that transaction");
      await reload();
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold tracking-tight">Transactions</h1>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-full bg-muted p-1">
            <span className="rounded-full bg-card px-3 py-1.5 text-xs font-bold shadow-sm">List</span>
            <Link to="/calendar" className="rounded-full px-3 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground">
              Calendar
            </Link>
          </div>
          <Button asChild className="h-11 rounded-full px-4 text-sm font-bold">
            <Link to="/add">
              <Plus className="mr-1 h-4 w-4" aria-hidden="true" /> Add
            </Link>
          </Button>
        </div>
      </div>

      <div className="space-y-3 rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search description, merchant or category"
            className="h-12 rounded-2xl pl-9 text-base"
            aria-label="Search transactions"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "All" },
            { id: "expense", label: "Expenses" },
            { id: "income", label: "Income" },
          ].map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                setType(option.id);
                setCategory("all");
              }}
              aria-pressed={type === option.id}
              className={cn(
                "min-h-11 rounded-full border px-4 text-sm font-bold transition-colors",
                type === option.id ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="h-12 rounded-2xl text-left text-sm">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="py-3 text-sm">
                All categories
              </SelectItem>
              {(type === "all" ? [...CATEGORIES, ...custom] : categoriesFor(type, custom)).map((c) => (
                <SelectItem key={c.id} value={c.id} className="py-3 text-sm">
                  <span className="flex items-center gap-2">
                    <CategoryIcon category={c.id} size="sm" />
                    {c.label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input type="month" value={month} onChange={(event) => setMonth(event.target.value)} className="h-12 rounded-2xl" aria-label="Filter by month" />
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{filtered.length} records</span>
          <span className="font-bold tabular">
            <span className="text-emerald-600 dark:text-emerald-400">+{formatMoney(totals.income, currency)}</span>
            <span className="mx-1.5 text-muted-foreground">·</span>
            <span>-{formatMoney(totals.expense, currency)}</span>
          </span>
        </div>

        <Link
          to="/split"
          className="flex min-h-11 items-center justify-between rounded-xl bg-brand-lavender/50 px-3 text-sm font-bold transition-colors hover:bg-brand-lavender/70"
        >
          <span className="flex items-center gap-2">
            <Users className="h-4 w-4" aria-hidden="true" /> Split a bill with friends
          </span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
        {isLoading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Loading your ledger…</p>
        ) : filtered.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-bold">Nothing here yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Record an expense or scan a receipt to fill this list.</p>
            <Button asChild className="mt-4 h-11 rounded-full px-5 text-sm font-bold">
              <Link to="/scan">Snap &amp; track</Link>
            </Button>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((tx) => (
              <TransactionRow key={tx.id} tx={tx} currency={currency} onEdit={setEditing} onDelete={removeTransaction} />
            ))}
          </ul>
        )}
      </div>

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto scroll-contain">
          <DialogHeader>
            <DialogTitle>Edit transaction</DialogTitle>
          </DialogHeader>
          {editing && <TransactionForm initial={editing} submitLabel="Save changes" onSaved={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}