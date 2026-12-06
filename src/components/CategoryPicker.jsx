import { Plus } from "lucide-react";
import { useState } from "react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { CustomCategoryDialog } from "@/components/CustomCategoryDialog";
import { categoriesFor } from "@/lib/finance";
import { useCategories } from "@/lib/useCategories";
import { cn } from "@/lib/utils";

// Category chips that only ever show the categories for the chosen type.
export function CategoryPicker({ type = "expense", value, onChange, usedIds = [], className }) {
  const { custom, reload } = useCategories();
  const [open, setOpen] = useState(false);
  const list = categoriesFor(type, custom);

  return (
    <div className={cn("space-y-2", className)}>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {list.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            aria-pressed={value === item.id}
            className={cn(
              "flex min-h-[4.5rem] flex-col items-center justify-center gap-1 rounded-2xl border px-1 py-2 text-center text-xs font-bold leading-tight transition-colors",
              value === item.id ? "border-primary bg-primary/15" : "border-border bg-background hover:bg-muted",
            )}
          >
            <CategoryIcon category={item.id} size="sm" />
            <span className="line-clamp-2">{item.label}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex min-h-[4.5rem] flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-border px-1 py-2 text-center text-xs font-bold leading-tight text-muted-foreground hover:bg-muted"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-dashed border-border">
            <Plus className="h-4 w-4" aria-hidden="true" />
          </span>
          New category
        </button>
      </div>

      <CustomCategoryDialog
        open={open}
        onOpenChange={setOpen}
        type={type}
        usedIds={usedIds}
        onChanged={(id) => {
          reload();
          if (id) onChange(id);
        }}
      />
    </div>
  );
}

export default CategoryPicker;