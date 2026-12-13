"use client";

import Link from "next/link";
import { ShoppingBag, Trash2 } from "lucide-react";
import { useCart, cartSubtotal } from "@/store/cart";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";
import { ProductThumb } from "@/components/product/ProductThumb";
import { QtyStepper } from "@/components/layout/CartDrawer";
import { buttonClass } from "@/components/ui/Button";
import { faNum, toman } from "@/lib/utils";

export function CartView() {
  const { lines, setQty, remove, clear } = useCart();
  const subtotal = cartSubtotal(lines);

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-[var(--radius-card)] bg-white px-6 py-20 text-center">
        <ShoppingBag className="size-14 text-ink-200" aria-hidden />
        <p className="text-lg font-bold">سبد خرید شما خالی است</p>
        <Link href="/products" className={buttonClass("primary", "lg")}>شروع خرید</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="rounded-[var(--radius-card)] bg-white p-2 sm:p-4">
        <ul className="divide-y divide-ink-100">
          {lines.map((l) => (
            <li key={l.id} className="flex gap-4 p-3">
              <Link href={`/product/${l.slug}`} className="size-24 shrink-0 rounded-2xl bg-ink-50 p-3"><ProductThumb image={l.image} art={l.art} name={l.name} /></Link>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Link href={`/product/${l.slug}`} className="font-bold leading-7 hover:text-brand-600">{l.name}</Link>
                <p className="ltr self-end text-xs text-ink-500 sm:self-start">{l.brand}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                  <QtyStepper value={l.qty} max={Math.min(20, l.stock)} onChange={(q) => setQty(l.id, q)} />
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold">{toman(l.price * l.qty)}</span>
                    <button type="button" onClick={() => remove(l.id)} className="grid size-9 place-items-center rounded-lg text-ink-400 hover:bg-red-50 hover:text-danger" aria-label={`حذف ${l.name}`}>
                      <Trash2 className="size-4.5" aria-hidden />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-ink-100 p-3">
          <Link href="/products" className="text-sm font-bold text-brand-600">ادامه‌ی خرید</Link>
          <button type="button" onClick={clear} className="text-sm text-ink-500 hover:text-danger">خالی کردن سبد</button>
        </div>
      </div>

      <aside className="h-fit space-y-4 rounded-[var(--radius-card)] bg-white p-5 lg:sticky lg:top-36">
        <h2 className="font-extrabold">خلاصه‌ی سفارش</h2>
        <dl className="space-y-2.5 text-sm">
          <div className="flex justify-between"><dt className="text-ink-500">تعداد کالا</dt><dd>{faNum(lines.reduce((n, l) => n + l.qty, 0))}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-500">جمع کالاها</dt><dd className="font-bold">{toman(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-500">هزینه‌ی ارسال</dt><dd className="text-ink-600">{subtotal >= FREE_SHIPPING_THRESHOLD ? "رایگان" : "در مرحله‌ی بعد"}</dd></div>
        </dl>
        <div className="flex items-center justify-between border-t border-ink-100 pt-4">
          <span className="text-sm text-ink-600">مبلغ قابل پرداخت</span>
          <span className="text-xl font-black">{toman(subtotal)}</span>
        </div>
        <Link href="/checkout" className={buttonClass("primary", "lg", "w-full")}>ادامه و ثبت سفارش</Link>
        <p className="text-center text-xs leading-6 text-ink-400">قیمت نهایی و موجودی هنگام ثبت سفارش دوباره بررسی می‌شود.</p>
      </aside>
    </div>
  );
}
