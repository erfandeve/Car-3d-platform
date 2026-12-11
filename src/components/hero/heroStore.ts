"use client";

import { create } from "zustand";
import { HERO_CARS, type CarId } from "./zones";

type HeroState = {
  /** خودرویی که بخش‌ها، رنگ و محصولات به آن مربوط‌اند */
  car: CarId;
  zone: string | null;
  sub: string | null;
  /** شناسه‌ی hover به شکل `car:id` */
  hovered: string | null;
  paints: Record<CarId, string>;
  ready: boolean;
  select: (zone: string | null, sub?: string | null, car?: CarId) => void;
  setCar: (car: CarId) => void;
  back: () => void;
  hover: (id: string | null) => void;
  setPaint: (c: string) => void;
  setReady: () => void;
};

export const useHero = create<HeroState>()((set, get) => ({
  car: HERO_CARS[0].id,
  zone: null,
  sub: null,
  hovered: null,
  paints: Object.fromEntries(HERO_CARS.map((c) => [c.id, c.paint])) as Record<CarId, string>,
  ready: false,
  select: (zone, sub = null, car) => set({ zone, sub, hovered: null, ...(car ? { car } : {}) }),
  setCar: (car) => {
    if (get().car !== car) set({ car, zone: null, sub: null });
  },
  back: () => {
    const { sub } = get();
    if (sub) set({ sub: null });
    else set({ zone: null });
  },
  hover: (hovered) => set({ hovered }),
  setPaint: (paint) => set((s) => ({ paints: { ...s.paints, [s.car]: paint } })),
  setReady: () => set({ ready: true }),
}));

/** بخش فعال برای یک خودروی مشخص (برای خودروی دیگر null) */
export const useCarZone = (car: CarId) => useHero((s) => (s.car === car ? s.zone : null));
