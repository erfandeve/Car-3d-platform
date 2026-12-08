"use client";

import { create } from "zustand";
import { PAINTS } from "./zones";

type HeroState = {
  zone: string | null;
  sub: string | null;
  hovered: string | null;
  paint: string;
  ready: boolean;
  select: (zone: string | null, sub?: string | null) => void;
  back: () => void;
  hover: (id: string | null) => void;
  setPaint: (c: string) => void;
  setReady: () => void;
};

export const useHero = create<HeroState>()((set, get) => ({
  zone: null,
  sub: null,
  hovered: null,
  paint: PAINTS[0].value,
  ready: false,
  select: (zone, sub = null) => set({ zone, sub, hovered: null }),
  back: () => {
    const { sub } = get();
    if (sub) set({ sub: null });
    else set({ zone: null });
  },
  hover: (hovered) => set({ hovered }),
  setPaint: (paint) => set({ paint }),
  setReady: () => set({ ready: true }),
}));
