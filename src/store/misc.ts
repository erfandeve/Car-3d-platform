"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ProductSummary } from "@/lib/data/types";

type WishState = {
  items: ProductSummary[];
  toggle: (p: ProductSummary) => void;
  has: (id: string) => boolean;
};

export const useWishlist = create<WishState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (p) =>
        set((s) => ({
          items: s.items.some((i) => i.id === p.id) ? s.items.filter((i) => i.id !== p.id) : [p, ...s.items].slice(0, 100),
        })),
      has: (id) => get().items.some((i) => i.id === id),
    }),
    { name: "mrd-wishlist", version: 1, skipHydration: true },
  ),
);

/** خودروی انتخابی کاربر (برای بررسی سازگاری قطعات) */
type GarageState = { car: string | null; setCar: (slug: string | null) => void };
export const useGarage = create<GarageState>()(
  persist((set) => ({ car: null, setCar: (car) => set({ car }) }), { name: "mrd-garage", version: 1, skipHydration: true }),
);

/** کاربر واردشده (فقط اطلاعات نمایشی؛ توکن در کوکی httpOnly است و به JS دسترسی ندارد) */
type AuthState = {
  user: { name: string; phone: string; admin?: boolean } | null;
  loaded: boolean;
  setUser: (u: AuthState["user"]) => void;
  refresh: () => Promise<void>;
};
export const useAuth = create<AuthState>()((set) => ({
  user: null,
  loaded: false,
  setUser: (user) => set({ user, loaded: true }),
  refresh: async () => {
    try {
      const r = await fetch("/api/auth/me", { cache: "no-store" });
      const d = (await r.json()) as { user: AuthState["user"] };
      set({ user: d.user, loaded: true });
    } catch {
      set({ loaded: true });
    }
  },
}));

type ToastState = { toasts: { id: number; text: string; tone: "ok" | "err" }[]; push: (text: string, tone?: "ok" | "err") => void };
export const useToast = create<ToastState>()((set) => ({
  toasts: [],
  push: (text, tone = "ok") => {
    const id = Date.now() + Math.random();
    set((s) => ({ toasts: [...s.toasts, { id, text, tone }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3200);
  },
}));
