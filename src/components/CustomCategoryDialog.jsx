import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { ICONS } from "@/components/CategoryIcon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CATEGORY_COLORS, CATEGORY_ICONS, CATEGORY_TONES, categoriesFor } from "@/lib/finance";
import { useCategories } from "@/lib/useCategories";
import { cn } from "@/lib/utils";

const EMPTY = { name: "", type: "expense", icon: "sparkles", color: "lavender" };

// Create, edit and remove the member's own categories. Built-in categories are
// never touched, and a category still used by a record cannot be deleted.
export function CustomCategoryDialog({ open, onOpenChange, type = "expense", usedIds = [], onChanged }) {
  const { custom, reload } = useCategories();
  const [form, setForm] = useState({ ...EMPTY, type });
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({ ...EMPTY, type });
      setEditingId(null);
    }
  }, [open, type]);

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({ name: item.label, type: item.type, icon: item.icon, color: item.color });
  };

  async function save(event) {
    event.preventDefault();
    const name = form.name.trim();
    if (!name) {
      toast.error("Give your category a name");
      return;
    }
    const duplicate = categoriesFor(form.type, custom).some(
      (item) => item.id !== editingId && item.label.trim().toLowerCase() === name.toLowerCase(),
    );
    if (duplicate) {
      toast.error(`"${name}" already exists in your ${form.type} categories`);
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await base44.entities.Category.update(editingId, { name, type: form.type, icon: form.icon, color: form.color });
        toast.success("Category updated");
      } else {
        const created = await base44.entities.Category.create({ name, type: form.type, icon: form.icon, color: form.color });
        toast.success(`${name} added`);
        onChanged?.(created?.id);
      }
      await reload();
      setEditingId(null);
      setForm({ ...EMPTY, type: form.type });
      if (editingId) onChanged?.();
    } catch {
      toast.error("Could not save that category");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item) {
    if (usedIds.includes(item.id)) {
      toast.error(`${item.label} is used by existing records, so it cannot be deleted`);
      return;
    }
    try {
      await base44.entities.Category.delete(item.id);
      toast.success(`${item.label} deleted`);
      if (editingId === item.id) {
        setEditingId(null);
        setForm({ ...EMPTY, type });
      }
      await reload();
      onChanged?.();
    } catch {
      toast.error("Could not delete that category");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto scroll-contain">
        <DialogHeader>
          <DialogTitle>Your categories</DialogTitle>
          <DialogDescription>Add your own category with a cute icon and pastel colour.</DialogDescription>
        </DialogHeader>

        {custom.length > 0 && (
          <ul className="space-y-2">
            {custom.map((item) => (
              <li key={item.id} className="flex items-center gap-2 rounded-2xl border border-border p-2">
                <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", CATEGORY_TONES[item.color])}>
                  {(() => {
                    const Icon = ICONS[item.icon] || ICONS.sparkles;
                    return <Icon className="h-4 w-4" aria-hidden="true" />;
                  })()}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-bold">{item.label}</span>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-muted-foreground">{item.type}</span>
                <button type="button" onClick={() => startEdit(item)} aria-label={`Edit ${item.label}`} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted">
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => remove(item)} aria-label={`Delete ${item.label}`} className="flex h-11 w-11 items-center justify-center rounded-full text-destructive hover:bg-muted">
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={save} className="space-y-3 rounded-2xl border border-border bg-muted/40 p-3">
          <p className="text-sm font-bold">{editingId ? "Edit category" : "New category"}</p>

          <div className="space-y-1.5">
            <Label htmlFor="category-name">Name</Label>
            <Input
              id="category-name"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="Bubble tea"
              className="h-11 rounded-xl text-base"
              maxLength={40}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Type</Label>
            <div className="flex gap-2">
              {["expense", "income"].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setForm((current) => ({ ...current, type: option }))}
                  aria-pressed={form.type === option}
                  className={cn(
                    "min-h-11 flex-1 rounded-full border px-3 text-sm font-bold capitalize",
                    form.type === option ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-background",
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Icon</Label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_ICONS.map((key) => {
                const Icon = ICONS[key] || ICONS.sparkles;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setForm((current) => ({ ...current, icon: key }))}
                    aria-label={key}
                    aria-pressed={form.icon === key}
                    className={cn(
                      "flex h-11 w-11 items-center justify-center rounded-xl border",
                      form.icon === key ? "border-primary bg-primary/15" : "border-border bg-background",
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Colour</Label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_COLORS.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => setForm((current) => ({ ...current, color: color.id }))}
                  aria-label={color.label}
                  aria-pressed={form.color === color.id}
                  className={cn(
                    "h-11 w-11 rounded-xl border-2",
                    CATEGORY_TONES[color.id],
                    form.color === color.id ? "border-primary" : "border-border",
                  )}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={saving} className="h-11 flex-1 rounded-full text-sm font-bold">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
              {editingId ? "Save changes" : "Add category"}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setEditingId(null);
                  setForm({ ...EMPTY, type });
                }}
                className="h-11 rounded-full text-sm font-bold"
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default CustomCategoryDialog;