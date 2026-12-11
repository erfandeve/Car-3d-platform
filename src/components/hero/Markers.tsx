"use client";

import { useCallback } from "react";
import { cn } from "@/lib/utils";
import { useHero } from "./heroStore";
import { HERO_CARS, ZONES, place, zoneById, type CarId, type Vec3 } from "./zones";

/**
 * نشانگرهای بخش‌های خودرو به‌صورت DOM معمولی (نه داخل Canvas).
 * موقعیت صفحه‌ای هر نشانگر در هر فریم توسط MarkerProjector داخل صحنه محاسبه
 * و مستقیماً روی style اعمال می‌شود؛ بدون رندر دوباره‌ی React.
 */
export type MarkerReg = { el: HTMLElement; pos: Vec3; normal?: Vec3 };
export const markerRegistry = new Map<string, MarkerReg>();

export function MarkerLayer() {
  const car = useHero((s) => s.car);
  const zoneId = useHero((s) => s.zone);
  const ready = useHero((s) => s.ready);
  const zone = zoneById(zoneId);
  if (!ready) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
      {!zone &&
        HERO_CARS.map((c, ci) => (
          <CarTag key={c.id} id={c.id} name={c.name} maker={c.maker} active={c.id === car} pos={[c.offset[0], 1.9, c.offset[2]]} delay={300 + ci * 120} />
        ))}
      {!zone
        ? HERO_CARS.flatMap((c, ci) =>
            ZONES.map((z, i) => {
              const p = place(c.id, z);
              return (
                <Marker
                  key={`${c.id}-${z.id}`}
                  car={c.id}
                  id={z.id}
                  label={z.short}
                  pos={p.marker}
                  normal={p.normal}
                  delay={450 + ci * 200 + i * 70}
                  small={false}
                  showLabel={c.id === car}
                />
              );
            }),
          )
        : (zone.children ?? []).map((sc, i) => (
            <Marker
              key={`${car}-${zone.id}-${sc.id}`}
              car={car}
              parent={zone.id}
              id={sc.id}
              label={sc.title}
              pos={place(car, sc).marker}
              delay={450 + i * 80}
              small
              showLabel
            />
          ))}
    </div>
  );
}

function useRegister(key: string, pos: Vec3, normal?: Vec3) {
  return useCallback(
    (el: HTMLDivElement | null) => {
      if (el) markerRegistry.set(key, { el, pos, normal });
      else markerRegistry.delete(key);
    },
    [key, pos, normal],
  );
}

/** برچسب نام خودرو بالای سقف؛ کلیک روی آن خودرو را فعال می‌کند */
function CarTag({ id, name, maker, active, pos, delay }: { id: CarId; name: string; maker: string; active: boolean; pos: Vec3; delay: number }) {
  const setCar = useHero((s) => s.setCar);
  const ref = useRegister(`tag:${id}`, pos);
  return (
    <div ref={ref} className="absolute left-0 top-0 size-0" style={{ opacity: 0, transition: "opacity .25s" }}>
      <button
        type="button"
        onClick={() => setCar(id)}
        aria-pressed={active}
        className={cn(
          "absolute -translate-x-1/2 -translate-y-full animate-fade-up whitespace-nowrap rounded-xl border px-2 py-1 text-center backdrop-blur-md transition sm:rounded-2xl sm:px-3.5 sm:py-1.5",
          active ? "border-brand-500/70 bg-brand-500/15" : "border-white/15 bg-ink-950/60 hover:border-white/40",
        )}
        style={{ animationDelay: `${delay}ms` }}
      >
        <span className="block text-xs font-black text-white sm:text-sm">{name}</span>
        <span className="block text-[10px] font-medium text-white/55">{maker}</span>
      </button>
    </div>
  );
}

function Marker({
  car,
  id,
  parent,
  label,
  pos,
  normal,
  delay,
  small,
  showLabel,
}: {
  car: CarId;
  id: string;
  parent?: string;
  label: string;
  pos: Vec3;
  normal?: Vec3;
  delay: number;
  small: boolean;
  showLabel: boolean;
}) {
  const select = useHero((s) => s.select);
  const hover = useHero((s) => s.hover);
  const hot = useHero((s) => s.hovered === `${car}:${id}` || (s.car === car && s.sub === id));
  const ref = useRegister(`${car}:${id}`, pos, normal);
  const carName = HERO_CARS.find((c) => c.id === car)!.name;

  return (
    <div ref={ref} className="absolute left-0 top-0 size-0" style={{ opacity: 0, transition: "opacity .25s" }}>
      <button
        type="button"
        onClick={() => (parent ? select(parent, id, car) : select(id, null, car))}
        onPointerEnter={() => hover(`${car}:${id}`)}
        onPointerLeave={() => hover(null)}
        onFocus={() => hover(`${car}:${id}`)}
        onBlur={() => hover(null)}
        aria-label={`${label} — ${carName}`}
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
          aria-hidden
          className={cn(
            "absolute right-8 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-bold text-white backdrop-blur-md transition duration-200",
            hot ? "border-brand-500 bg-brand-500" : "border-white/15 bg-ink-950/75",
            !showLabel && !hot && "pointer-events-none scale-90 opacity-0 group-hover/m:scale-100 group-hover/m:opacity-100 group-focus-visible/m:opacity-100",
            // روی موبایل در نمای کلی فقط نقطه‌ها دیده می‌شوند تا برچسب‌ها از لبه بیرون نزنند
            !small && !hot && "max-sm:hidden",
          )}
        >
          {label}
        </span>
      </button>
    </div>
  );
}
