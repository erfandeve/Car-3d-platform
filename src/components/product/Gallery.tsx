"use client";

import { useState } from "react";
import type { PartArt as Art } from "@/lib/data/types";
import { PartArt } from "./PartArt";
import { cn } from "@/lib/utils";

const VIEWS = [
  { label: "نمای اصلی", cls: "" },
  { label: "نمای زاویه‌دار", cls: "-rotate-12 scale-95" },
  { label: "نمای نزدیک", cls: "scale-[1.45] translate-y-4" },
];

export function Gallery({ art, name }: { art: Art; name: string }) {
  const [view, setView] = useState(0);
  const [origin, setOrigin] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <div
        className="relative aspect-square cursor-zoom-in overflow-hidden rounded-[var(--radius-card)] bg-[radial-gradient(circle_at_50%_40%,#fff_0%,#ececea_75%)]"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}
        onMouseLeave={() => setOrigin(null)}
      >
        <div className="absolute inset-0 p-12 transition-transform duration-300" style={origin ? { transform: "scale(1.6)", transformOrigin: origin } : undefined}>
          <div className={cn("size-full transition duration-500", VIEWS[view].cls)}>
            <PartArt art={art} title={name} />
          </div>
        </div>
        <span className="absolute bottom-3 start-3 rounded-full bg-white/80 px-2.5 py-1 text-[11px] text-ink-500 backdrop-blur">تصویر نمایشی</span>
      </div>
      <div className="grid grid-cols-3 gap-3" role="tablist" aria-label="تصاویر محصول">
        {VIEWS.map((v, i) => (
          <button key={v.label} type="button" role="tab" aria-selected={view === i} aria-label={v.label} onClick={() => setView(i)}
            className={cn("aspect-square overflow-hidden rounded-2xl border-2 bg-white p-4 transition", view === i ? "border-brand-500" : "border-transparent hover:border-ink-200")}>
            <div className={cn("size-full", v.cls)}><PartArt art={art} title={v.label} /></div>
          </button>
        ))}
      </div>
    </div>
  );
}
