"use client";

import { useState } from "react";
import { CheckCircle2, CircleAlert, Car as CarIcon } from "lucide-react";
import type { ProductSummary } from "@/lib/data/types";
import { CARS } from "@/lib/data/catalog-meta";
import { useGarage } from "@/store/misc";
import { QtyStepper } from "@/components/layout/CartDrawer";
import { AddToCartButton, WishlistButton } from "./CartButtons";
import { cn } from "@/lib/utils";

export function BuyBox({ product, cars }: { product: ProductSummary; cars: string[] }) {
  const [qty, setQty] = useState(1);
  const car = useGarage((s) => s.car);
  const setCar = useGarage((s) => s.setCar);
  const out = product.stock <= 0;
  const fits = car ? cars.includes(car) : null;

  return (
    <div className="space-y-4">
      <div className={cn("rounded-2xl border p-4 transition", fits === true ? "border-emerald-200 bg-emerald-50" : fits === false ? "border-amber-200 bg-amber-50" : "border-ink-100 bg-ink-50")}>
        <label htmlFor="fit-car" className="mb-2 flex items-center gap-2 text-sm font-bold text-ink-800">
          <CarIcon className="size-4.5" aria-hidden /> آیا این قطعه با خودروی من سازگار است؟
        </label>
        <select id="fit-car" value={car ?? ""} onChange={(e) => setCar(e.target.value || null)}
          className="h-11 w-full rounded-xl border border-ink-200 bg-white px-3 text-sm focus:border-brand-500 focus:outline-none">
          <option value="">خودروی خود را انتخاب کنید</option>
          {CARS.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        {fits != null && (
          <p role="status" className={cn("mt-2 flex items-center gap-1.5 text-sm font-bold", fits ? "text-success" : "text-amber-700")}>
            {fits ? <CheckCircle2 className="size-4.5" aria-hidden /> : <CircleAlert className="size-4.5" aria-hidden />}
            {fits ? "این قطعه با خودروی شما سازگار است." : "این قطعه برای خودروی شما تأیید نشده است؛ با پشتیبانی مشورت کنید."}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        {!out && <QtyStepper value={qty} max={Math.min(20, product.stock)} onChange={setQty} size="md" />}
        <AddToCartButton product={product} qty={qty} disabled={out} className="flex-1" />
        <WishlistButton product={product} className="size-13 rounded-xl border border-ink-200 shadow-none" />
      </div>
    </div>
  );
}
