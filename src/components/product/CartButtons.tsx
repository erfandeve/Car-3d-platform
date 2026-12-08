"use client";

import { Heart, Plus, ShoppingBag } from "lucide-react";
import type { ProductSummary } from "@/lib/data/types";
import { useCart } from "@/store/cart";
import { useToast, useWishlist } from "@/store/misc";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export function AddToCartButton({
  product,
  qty = 1,
  compact,
  disabled,
  className,
}: {
  product: ProductSummary;
  qty?: number;
  compact?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  const add = useCart((s) => s.add);
  if (compact) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => add(product, qty)}
        aria-label={`افزودن ${product.name} به سبد خرید`}
        className={cn(
          "relative z-10 grid size-10 shrink-0 place-items-center rounded-xl bg-ink-900 text-white transition hover:bg-brand-500 active:scale-95 disabled:bg-ink-200",
          className,
        )}
      >
        <Plus className="size-5" aria-hidden />
      </button>
    );
  }
  return (
    <Button size="lg" disabled={disabled} onClick={() => add(product, qty)} className={cn("w-full", className)}>
      <ShoppingBag className="size-5" aria-hidden />
      {disabled ? "ناموجود" : "افزودن به سبد خرید"}
    </Button>
  );
}

export function WishlistButton({ product, className }: { product: ProductSummary; className?: string }) {
  const active = useWishlist((s) => s.items.some((i) => i.id === product.id));
  const toggle = useWishlist((s) => s.toggle);
  const push = useToast((s) => s.push);
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
      onClick={() => {
        toggle(product);
        push(active ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد");
      }}
      className={cn(
        "relative z-10 grid size-9 place-items-center rounded-full bg-white/90 text-ink-600 shadow-sm backdrop-blur transition hover:text-brand-600",
        className,
      )}
    >
      <Heart className={cn("size-4.5", active && "fill-brand-500 text-brand-500")} aria-hidden />
    </button>
  );
}
