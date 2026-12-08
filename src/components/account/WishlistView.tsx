"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlist } from "@/store/misc";
import { ProductCard } from "@/components/product/ProductCard";
import { buttonClass } from "@/components/ui/Button";

export function WishlistView() {
  const items = useWishlist((s) => s.items);
  if (!items.length) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-[var(--radius-card)] bg-white px-6 py-20 text-center">
        <Heart className="size-12 text-ink-200" aria-hidden />
        <p className="font-bold">هنوز کالایی را نشان نکرده‌اید</p>
        <Link href="/products" className={buttonClass("dark")}>مشاهده‌ی محصولات</Link>
      </div>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
      {items.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}
    </ul>
  );
}
