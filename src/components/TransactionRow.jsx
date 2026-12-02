import { Pencil, Sparkles, Trash2 } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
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
import { formatMoney, SOURCE_LABELS } from "@/lib/finance";

export function TransactionRow({ tx, currency, onEdit, onDelete }) {
  return (
    <li className="flex items-center gap-3 py-3">
      <CategoryIcon category={tx.category} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold">{tx.description || tx.merchant || "Transaction"}</p>
        <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span>{tx.date}</span>
          <span aria-hidden="true">·</span>
          <span>{tx.account || "Cash wallet"}</span>
          {tx.source && tx.source !== "manual" && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-brand-lavender/80 px-1.5 py-0.5 text-xs font-bold text-foreground">
              <Sparkles className="h-2.5 w-2.5" aria-hidden="true" /> {SOURCE_LABELS[tx.source]}
            </span>
          )}
        </p>
      </div>
      <span className={`shrink-0 text-sm font-bold tabular ${tx.type === "income" ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"}`}>
        {tx.type === "income" ? "+" : "-"}
        {formatMoney(tx.amount, currency)}
      </span>

      {(onEdit || onDelete) && (
        <div className="flex shrink-0 items-center">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(tx)}
              aria-label={`Edit ${tx.description || "transaction"}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          {onDelete && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button
                  type="button"
                  aria-label={`Delete ${tx.description || "transaction"}`}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this transaction?</AlertDialogTitle>
                  <AlertDialogDescription>
                    {tx.description || "This record"} ({formatMoney(tx.amount, currency)}) will be removed from your ledger and your
                    balance will change. This cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep it</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onDelete(tx)}>Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      )}
    </li>
  );
}

export default TransactionRow;