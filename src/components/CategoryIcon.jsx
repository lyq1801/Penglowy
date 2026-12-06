import {
  BookOpen,
  Briefcase,
  Bus,
  Coffee,
  Droplet,
  Gamepad2,
  Gift,
  GraduationCap,
  HandCoins,
  Home,
  Laptop,
  PawPrint,
  PiggyBank,
  Plane,
  ReceiptText,
  RotateCcw,
  ShoppingBag,
  ShoppingBasket,
  Sparkles,
  Stethoscope,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { categoryMeta, categoryTone } from "@/lib/finance";
import { useCategories } from "@/lib/useCategories";
import { cn } from "@/lib/utils";

export const ICONS = {
  coffee: Coffee,
  basket: ShoppingBasket,
  bus: Bus,
  bag: ShoppingBag,
  receipt: ReceiptText,
  gamepad: Gamepad2,
  stethoscope: Stethoscope,
  book: BookOpen,
  droplet: Droplet,
  plane: Plane,
  gift: Gift,
  sparkles: Sparkles,
  wallet: Wallet,
  handcoins: HandCoins,
  laptop: Laptop,
  briefcase: Briefcase,
  graduation: GraduationCap,
  trending: TrendingUp,
  refund: RotateCcw,
  piggy: PiggyBank,
  home: Home,
  paw: PawPrint,
};

// One consistent pastel icon for a category, custom categories included.
export function CategoryIcon({ category, size = "md", className }) {
  const { custom } = useCategories();
  const meta = categoryMeta(category, custom);
  const Icon = ICONS[meta.icon] || Sparkles;
  const box = size === "sm" ? "h-9 w-9" : size === "lg" ? "h-12 w-12" : size === "xs" ? "h-7 w-7" : "h-11 w-11";
  const glyph = size === "sm" ? "h-4 w-4" : size === "xs" ? "h-3.5 w-3.5" : "h-5 w-5";
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full",
        box,
        categoryTone(meta),
        className,
      )}
    >
      <Icon className={glyph} strokeWidth={2.2} aria-hidden="true" />
    </span>
  );
}

export default CategoryIcon;