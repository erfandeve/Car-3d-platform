"use client";

import { useState } from "react";
import type { ProductSummary } from "@/lib/data/types";
import { QtyStepper } from "@/components/layout/CartDrawer";
import { AddToCartButton, WishlistButton } from "./CartButtons";

export function BuyBox({ product }: { product: ProductSummary }) {
  const [qty, setQty] = useState(1);
  const out = product.stock <= 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        {!out && <QtyStepper value={qty} max={Math.min(20, product.stock)} onChange={setQty} size="md" />}
        <AddToCartButton product={product} qty={qty} disabled={out} className="flex-1" />
        <WishlistButton product={product} className="size-13 rounded-xl border border-ink-200 shadow-none" />
      </div>
    </div>
  );
}
