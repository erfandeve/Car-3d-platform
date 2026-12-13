"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart, cartSubtotal } from "@/store/cart";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";
import { ProductThumb } from "@/components/product/ProductThumb";
import { buttonClass } from "@/components/ui/Button";
import { cn, faNum, toman } from "@/lib/utils";

export function CartDrawer() {
  const { lines, drawerOpen: open, openDrawer, setQty, remove } = useCart();
  const panel = useRef<HTMLDivElement>(null);
  const subtotal = cartSubtotal(lines);
  const remain = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && openDrawer(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, openDrawer]);

  return (
    <div className={cn("fixed inset-0 z-[60]", open ? "visible" : "invisible")} aria-hidden={!open}>
      <div
        className={cn("absolute inset-0 bg-ink-950/40 backdrop-blur-[2px] transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        onClick={() => openDrawer(false)}
      />
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="سبد خرید"
        className={cn(
          "absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-white shadow-2xl outline-none transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
          <h2 className="text-lg font-extrabold">سبد خرید <span className="text-sm font-medium text-ink-400">({faNum(lines.length)} قلم)</span></h2>
          <button type="button" onClick={() => openDrawer(false)} className="grid size-10 place-items-center rounded-xl hover:bg-ink-50" aria-label="بستن سبد خرید">
            <X className="size-5" aria-hidden />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-ink-50">
              <ShoppingBag className="size-9 text-ink-300" aria-hidden />
            </span>
            <p className="font-bold text-ink-800">سبد خرید شما خالی است</p>
            <p className="text-sm text-ink-500">از نمای سه‌بعدی خودرو یا دسته‌بندی‌ها قطعه‌ی مورد نیازتان را پیدا کنید.</p>
            <Link href="/products" onClick={() => openDrawer(false)} className={buttonClass("dark")}>مشاهده‌ی محصولات</Link>
          </div>
        ) : (
          <>
            <div className="border-b border-ink-100 px-5 py-3 text-xs">
              {remain > 0 ? (
                <p className="text-ink-600">فقط <b className="text-ink-900">{toman(remain)}</b> تا ارسال رایگان</p>
              ) : (
                <p className="font-bold text-success">ارسال این سفارش رایگان است 🎉</p>
              )}
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100">
                <div className="h-full rounded-full bg-brand-500 transition-[width] duration-500" style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }} />
              </div>
            </div>
            <ul className="flex-1 divide-y divide-ink-100 overflow-y-auto px-5">
              {lines.map((l) => (
                <li key={l.id} className="flex gap-3 py-4">
                  <Link href={`/product/${l.slug}`} onClick={() => openDrawer(false)} className="size-20 shrink-0 rounded-xl bg-ink-50 p-2">
                    <ProductThumb image={l.image} art={l.art} name={l.name} />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <Link href={`/product/${l.slug}`} onClick={() => openDrawer(false)} className="line-clamp-2 text-sm font-bold leading-6 text-ink-900">
                      {l.name}
                    </Link>
                    <p className="text-sm font-extrabold">{toman(l.price * l.qty)}</p>
                    <div className="flex items-center justify-between">
                      <QtyStepper value={l.qty} max={Math.min(20, l.stock)} onChange={(q) => setQty(l.id, q)} />
                      <button type="button" onClick={() => remove(l.id)} className="grid size-9 place-items-center rounded-lg text-ink-400 hover:bg-red-50 hover:text-danger" aria-label={`حذف ${l.name}`}>
                        <Trash2 className="size-4.5" aria-hidden />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-3 border-t border-ink-100 p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-600">جمع کل</span>
                <span className="text-lg font-black">{toman(subtotal)}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Link href="/cart" onClick={() => openDrawer(false)} className={buttonClass("outline", "lg")}>مشاهده‌ی سبد</Link>
                <Link href="/checkout" onClick={() => openDrawer(false)} className={buttonClass("primary", "lg")}>ادامه‌ی خرید</Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function QtyStepper({ value, max, onChange, size = "sm" }: { value: number; max: number; onChange: (n: number) => void; size?: "sm" | "md" }) {
  const h = size === "md" ? "h-12" : "h-9";
  return (
    <div className={cn("inline-flex items-center rounded-xl border border-ink-200 bg-white", h)}>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} className={cn("grid place-items-center text-ink-700 disabled:opacity-30", size === "md" ? "w-11" : "w-9")} aria-label="افزایش تعداد">
        <Plus className="size-4" aria-hidden />
      </button>
      <span className="min-w-7 text-center text-sm font-bold" aria-live="polite">{faNum(value)}</span>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} className={cn("grid place-items-center text-ink-700 disabled:opacity-30", size === "md" ? "w-11" : "w-9")} aria-label="کاهش تعداد">
        <Minus className="size-4" aria-hidden />
      </button>
    </div>
  );
}
