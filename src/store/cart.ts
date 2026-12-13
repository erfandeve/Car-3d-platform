"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ProductSummary } from "@/lib/data/types";

/**
 * سبد خرید سمت کلاینت. فقط برای نمایش است؛ قیمت نهایی و موجودی هنگام ثبت سفارش
 * روی سرور از منبع اصلی محاسبه می‌شود.
 */
export type CartLine = Pick<ProductSummary, "id" | "slug" | "name" | "brand" | "price" | "art" | "stock" | "category" | "image"> & {
  qty: number;
};

type CartState = {
  lines: CartLine[];
  drawerOpen: boolean;
  add: (p: ProductSummary, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  openDrawer: (open: boolean) => void;
};

const MAX_QTY = 20;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      drawerOpen: false,
      add: (p, qty = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.id === p.id);
          const limit = Math.min(MAX_QTY, p.stock);
          if (existing) {
            return {
              drawerOpen: true,
              lines: s.lines.map((l) => (l.id === p.id ? { ...l, qty: Math.min(limit, l.qty + qty) } : l)),
            };
          }
          const { id, slug, name, brand, price, art, stock, category, image } = p;
          return {
            drawerOpen: true,
            lines: [...s.lines, { id, slug, name, brand, price, art, stock, category, image, qty: Math.min(limit, qty) }],
          };
        }),
      setQty: (id, qty) =>
        set((s) => ({
          lines: s.lines.map((l) =>
            l.id === id ? { ...l, qty: Math.max(1, Math.min(Math.min(MAX_QTY, l.stock), Math.floor(qty) || 1)) } : l,
          ),
        })),
      remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.id !== id) })),
      clear: () => set({ lines: [] }),
      openDrawer: (open) => set({ drawerOpen: open }),
    }),
    {
      name: "mrd-cart",
      skipHydration: true,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
      // داده‌ی localStorage قابل دستکاری است؛ ساختار را پیش از استفاده پاک‌سازی می‌کنیم
      merge: (persisted, current) => {
        const raw = (persisted as { lines?: unknown })?.lines;
        const lines = Array.isArray(raw)
          ? raw
              .filter(
                (l): l is CartLine =>
                  !!l && typeof l === "object" && typeof (l as CartLine).id === "string" && /^p\d{3}$/.test((l as CartLine).id) &&
                  Number.isFinite((l as CartLine).qty) && Number.isFinite((l as CartLine).price),
              )
              .slice(0, 50)
              .map((l) => ({ ...l, qty: Math.max(1, Math.min(MAX_QTY, Math.floor(l.qty))) }))
          : [];
        return { ...current, lines };
      },
    },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty * l.price, 0);
