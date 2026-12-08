"use client";

import { useCallback } from "react";
import { cn } from "@/lib/utils";
import { useHero } from "./heroStore";
import { ZONES, zoneById, type Vec3 } from "./zones";

/**
 * نشانگرهای بخش‌های خودرو به‌صورت DOM معمولی (نه داخل Canvas).
 * موقعیت صفحه‌ای هر نشانگر در هر فریم توسط MarkerProjector داخل صحنه محاسبه
 * و مستقیماً روی style اعمال می‌شود؛ بدون رندر دوباره‌ی React.
 */
export type MarkerReg = { el: HTMLElement; pos: Vec3; normal?: Vec3 };
export const markerRegistry = new Map<string, MarkerReg>();

export function MarkerLayer() {
  const zoneId = useHero((s) => s.zone);
  const ready = useHero((s) => s.ready);
  const zone = zoneById(zoneId);
  if (!ready) return null;

  const items = !zone
    ? ZONES.map((z, i) => ({ id: z.id, parent: undefined, label: z.short, pos: z.marker, normal: z.normal, delay: 400 + i * 90, small: false }))
    : (zone.children ?? []).map((c, i) => ({ id: c.id, parent: zone.id, label: c.title, pos: c.marker, normal: undefined, delay: 450 + i * 80, small: true }));

  return (
    <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden={false}>
      {items.map((m) => (
        <Marker key={`${zoneId}-${m.id}`} {...m} />
      ))}
    </div>
  );
}

function Marker({
  id,
  parent,
  label,
  pos,
  normal,
  delay,
  small,
}: {
  id: string;
  parent?: string;
  label: string;
  pos: Vec3;
  normal?: Vec3;
  delay: number;
  small: boolean;
}) {
  const select = useHero((s) => s.select);
  const hover = useHero((s) => s.hover);
  const hot = useHero((s) => s.hovered === id || s.sub === id);

  const ref = useCallback(
    (el: HTMLDivElement | null) => {
      if (el) markerRegistry.set(id, { el, pos, normal });
      else markerRegistry.delete(id);
    },
    [id, pos, normal],
  );

  return (
    <div ref={ref} className="absolute left-0 top-0 size-0" style={{ opacity: 0, transition: "opacity .25s" }}>
      <button
        type="button"
        onClick={() => (parent ? select(parent, id) : select(id))}
        onPointerEnter={() => hover(id)}
        onPointerLeave={() => hover(null)}
        onFocus={() => hover(id)}
        onBlur={() => hover(null)}
        className="group/m absolute -translate-x-1/2 -translate-y-1/2 animate-fade-up"
        style={{ animationDelay: `${delay}ms` }}
      >
        <span className="relative grid size-7 place-items-center">
          <span className="absolute inset-0 animate-pulse-ring rounded-full bg-brand-500/60" aria-hidden />
          <span
            className={cn(
              "relative rounded-full border-2 border-white bg-brand-500 shadow-[0_0_0_4px_rgba(238,90,23,.25)] transition duration-200",
              small ? "size-3.5" : "size-4",
              hot && "scale-125 border-brand-500 bg-white",
            )}
          />
        </span>
        <span
          className={cn(
            "absolute right-8 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-bold text-white backdrop-blur-md transition duration-200",
            hot ? "border-brand-500 bg-brand-500" : "border-white/15 bg-ink-950/75",
          )}
        >
          {label}
        </span>
      </button>
    </div>
  );
}
