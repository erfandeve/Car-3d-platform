"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ChevronLeft, Hand, MousePointerClick, RotateCcw, X } from "lucide-react";
import type { ProductSummary } from "@/lib/data/types";
import { categoryBySlug } from "@/lib/data/catalog-meta";
import { ProductThumb } from "@/components/product/ProductThumb";
import { AddToCartButton } from "@/components/product/CartButtons";
import { cn, faNum, toman } from "@/lib/utils";
import { useHero } from "./heroStore";
import { HERO_CARS, PAINTS, ZONES, carById, subZoneById, zoneById } from "./zones";
import { CarPoster } from "./CarPoster";
import { MarkerLayer } from "./Markers";

const Scene = dynamic(() => import("./Scene"), { ssr: false, loading: () => null });

// فقط یک‌بار بررسی می‌شود؛ ساختن context در هر رندر باعث از دست رفتن context اصلی می‌شود
let webglSupport: boolean | undefined;
function detectWebGL() {
  if (webglSupport === undefined) {
    try {
      const c = document.createElement("canvas");
      const ctx = c.getContext("webgl2") || c.getContext("webgl");
      webglSupport = !!ctx;
      (ctx as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}

function useWebGL() {
  return useSyncExternalStore(
    () => () => {},
    detectWebGL,
    () => true,
  );
}

function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export function HeroShell({
  intro,
  products,
}: {
  intro: React.ReactNode;
  products: Record<string, Record<string, ProductSummary[]>>;
}) {
  const section = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(true);
  const [mountScene, setMountScene] = useState(false);
  const webgl = useWebGL();
  const reducedMotion = useReducedMotion();
  const { car, zone: zoneId, sub: subId, ready, back, select, setCar } = useHero();
  const zone = zoneById(zoneId);

  // بارگذاری صحنه‌ی سه‌بعدی پس از رندر اولیه (LCP سریع با متن و پوستر)
  useEffect(() => {
    if (!webgl) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => setMountScene(true), { timeout: 1200 });
    else setTimeout(() => setMountScene(true), 300);
  }, [webgl]);

  // توقف رندر وقتی هیرو دیده نمی‌شود (صرفه‌جویی در باتری/GPU)
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && useHero.getState().zone) back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back]);

  return (
    <section
      ref={section}
      aria-label="نمای سه‌بعدی خودرو و انتخاب قطعه"
      className="relative isolate overflow-hidden bg-ink-950 text-white"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_40%_60%,#2a2016_0%,#14151a_45%,#0b0c0f_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-ink-950 to-transparent" />

      <div className="relative h-[clamp(600px,88svh,860px)]">
        {/* پوستر تا زمان آماده شدن صحنه */}
        <div
          className={cn(
            "pointer-events-none absolute inset-0 grid place-items-end justify-center pb-[22%] transition-opacity duration-700 lg:pb-[12%]",
            ready && webgl ? "opacity-0" : "opacity-100",
          )}
        >
          <CarPoster className="w-[82vw] max-w-[560px] text-white/10" />
        </div>

        {webgl && mountScene && (
          <div className="absolute inset-0">
            <Scene active={inView} reducedMotion={reducedMotion} />
          </div>
        )}
        {webgl && mountScene && <MarkerLayer />}

        {/* متن معرفی */}
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 transition duration-500",
            zone ? "translate-y-[-12px] opacity-0" : "opacity-100",
          )}
        >
          <div className="mx-auto max-w-7xl px-4 pt-7 text-center sm:px-6 lg:px-8 lg:pt-10">
            <div className="pointer-events-auto mx-auto max-w-2xl">{intro}</div>
          </div>
        </div>

        {/* راهنما */}
        {!zone && (
          <div className="pointer-events-none absolute inset-x-0 bottom-[8.5rem] hidden justify-center md:flex">
            <p className="flex items-center gap-4 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/70 backdrop-blur">
              <span className="flex items-center gap-1.5"><MousePointerClick className="size-4 text-brand-400" aria-hidden />روی هر قسمت خودرو بزنید</span>
              <span className="h-3 w-px bg-white/20" aria-hidden />
              <span className="flex items-center gap-1.5"><Hand className="size-4 text-brand-400" aria-hidden />برای چرخاندن بکشید</span>
            </p>
          </div>
        )}

        {/* رنگ خودرو */}
        <PaintPicker hidden={!!zone || !webgl} />

        {/* پنل محصولات بخش انتخاب‌شده */}
        <ZonePanel products={products} />

        {/* دکمه‌ی بازگشت */}
        {zone && (
          <button
            type="button"
            onClick={back}
            className="absolute end-4 top-4 z-20 flex h-11 items-center gap-2 rounded-full border border-white/15 bg-ink-950/70 px-4 text-sm font-bold text-white backdrop-blur transition hover:bg-ink-900 lg:end-8 lg:top-8"
          >
            <RotateCcw className="size-4" aria-hidden />
            {subId ? "بازگشت" : "نمای کامل خودرو"}
          </button>
        )}

        {/* انتخاب بخش‌ها (دسترسی‌پذیر و جایگزین برای دستگاه‌های بدون WebGL) */}
        <nav
          aria-label="بخش‌های خودرو"
          className={cn(
            "absolute inset-x-0 bottom-0 z-10 transition duration-300",
            zone ? "pointer-events-none translate-y-4 opacity-0" : "opacity-100",
          )}
        >
          <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
            <div className="mb-3 flex justify-center">
              <div role="radiogroup" aria-label="انتخاب خودرو" className="inline-flex rounded-2xl border border-white/10 bg-white/[.06] p-1 backdrop-blur">
                {HERO_CARS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={car === c.id}
                    aria-label={`${c.maker} (${c.name})`}
                    onClick={() => setCar(c.id)}
                    className={cn(
                      "h-9 rounded-xl px-5 text-sm font-bold transition",
                      car === c.id ? "bg-brand-500 text-white shadow-lg shadow-brand-500/25" : "text-white/70 hover:text-white",
                    )}
                  >
                    {c.maker}
                  </button>
                ))}
              </div>
            </div>
            <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0 md:justify-center">
              {ZONES.map((z) => (
                <li key={z.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => select(z.id, null, car)}
                    className="flex h-11 items-center gap-2 rounded-2xl border border-white/10 bg-white/[.06] px-4 text-sm font-semibold text-white/90 backdrop-blur transition hover:border-brand-500/60 hover:bg-brand-500/15"
                  >
                    <span className="size-1.5 rounded-full bg-brand-500" aria-hidden />
                    {z.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
    </section>
  );
}

function PaintPicker({ hidden }: { hidden: boolean }) {
  const paint = useHero((s) => s.paints[s.car]);
  const setPaint = useHero((s) => s.setPaint);
  return (
    <div
      className={cn(
        "absolute bottom-32 end-4 z-10 hidden flex-col items-center gap-2 rounded-full border border-white/10 bg-white/5 p-2 backdrop-blur transition lg:flex lg:end-8",
        hidden && "pointer-events-none opacity-0",
      )}
      role="radiogroup"
      aria-label="رنگ خودرو"
    >
      {PAINTS.map((p) => (
        <button
          key={p.value}
          type="button"
          role="radio"
          aria-checked={paint === p.value}
          aria-label={p.name}
          title={p.name}
          onClick={() => setPaint(p.value)}
          className={cn(
            "size-6 rounded-full border-2 transition",
            paint === p.value ? "scale-110 border-white" : "border-white/20 hover:border-white/60",
          )}
          style={{ background: p.value }}
        />
      ))}
    </div>
  );
}

function ZonePanel({ products }: { products: Record<string, Record<string, ProductSummary[]>> }) {
  const { car, zone: zoneId, sub: subId, select } = useHero();
  const carInfo = carById(car);
  const zone = zoneById(zoneId);
  const sub = subZoneById(zone, subId);
  const open = !!zone;
  const category = sub?.category ?? zone?.category;
  const list = category ? products[car]?.[category] ?? [] : [];
  const cat = category ? categoryBySlug(category) : undefined;
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (open) heading.current?.focus({ preventScroll: true });
  }, [open, zoneId, subId]);

  return (
    <aside
      aria-label="محصولات بخش انتخاب‌شده"
      aria-hidden={!open}
      className={cn(
        "absolute z-20 flex flex-col overflow-hidden bg-white text-ink-900 shadow-2xl transition duration-500 ease-[cubic-bezier(.2,.7,.2,1)]",
        "inset-x-0 bottom-0 max-h-[56%] rounded-t-3xl",
        "lg:inset-x-auto lg:start-8 lg:top-8 lg:bottom-8 lg:max-h-none lg:w-[400px] lg:rounded-3xl",
        open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-8 opacity-0 lg:translate-y-0 lg:translate-x-8",
      )}
    >
      {zone && (
        <>
          <div className="border-b border-ink-100 p-5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <ol className="flex flex-wrap items-center gap-1 text-xs text-ink-500">
                <li>
                  <button type="button" onClick={() => select(null)} className="hover:text-ink-900">نمای کامل</button>
                </li>
                <ChevronLeft className="size-3" aria-hidden />
                <li className="font-semibold text-brand-600">{carInfo.name}</li>
                <ChevronLeft className="size-3" aria-hidden />
                <li>
                  {sub ? (
                    <button type="button" onClick={() => select(zone.id)} className="hover:text-ink-900">{zone.short}</button>
                  ) : (
                    <span className="font-bold text-ink-800">{zone.short}</span>
                  )}
                </li>
                {sub && (
                  <>
                    <ChevronLeft className="size-3" aria-hidden />
                    <li className="font-bold text-ink-800">{sub.title}</li>
                  </>
                )}
              </ol>
              <button type="button" onClick={() => select(null)} className="grid size-8 place-items-center rounded-lg text-ink-400 hover:bg-ink-50 hover:text-ink-900 lg:hidden" aria-label="بستن">
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <h2 ref={heading} tabIndex={-1} className="text-xl font-black outline-none">
              {sub?.title ?? zone.title}
            </h2>
            {!sub && <p className="mt-1 text-sm leading-6 text-ink-500">{zone.description}</p>}

            {zone.children && (
              <div className="no-scrollbar -mx-5 mt-3 flex gap-1.5 overflow-x-auto px-5" role="tablist" aria-label="قطعات این بخش">
                {zone.children.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={subId === c.id}
                    onClick={() => select(zone.id, subId === c.id ? null : c.id)}
                    className={cn(
                      "h-9 shrink-0 rounded-xl border px-3 text-xs font-bold transition",
                      subId === c.id ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 text-ink-700 hover:border-ink-400",
                    )}
                  >
                    {c.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          <ul className="flex-1 divide-y divide-ink-100 overflow-y-auto px-5" key={category}>
            {list.map((p, i) => (
              <li key={p.id} className="flex animate-fade-up items-center gap-3 py-3" style={{ animationDelay: `${i * 50}ms` }}>
                <Link href={`/product/${p.slug}`} className="size-16 shrink-0 rounded-xl bg-ink-50 p-2" tabIndex={-1} aria-hidden>
                  <ProductThumb image={p.image} art={p.art} name={p.name} />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/product/${p.slug}`} className="line-clamp-2 text-sm font-bold leading-6 hover:text-brand-600">
                    {p.name}
                  </Link>
                  <p className="mt-0.5 text-sm font-extrabold">{toman(p.price)}</p>
                </div>
                <AddToCartButton product={p} compact disabled={p.stock <= 0} />
              </li>
            ))}
            {list.length === 0 && (
              <li className="py-10 text-center text-sm leading-7 text-ink-500">
                فعلاً قطعه‌ی سازگار با {carInfo.name} در این بخش موجود نیست.
                <br />
                برای استعلام با ما تماس بگیرید.
              </li>
            )}
          </ul>

          {cat && (
            <div className="border-t border-ink-100 p-4">
              <Link
                href={`/category/${cat.slug}?car=${car}`}
                className="flex h-12 items-center justify-between rounded-xl bg-ink-50 px-4 text-sm font-bold text-ink-800 transition hover:bg-ink-900 hover:text-white"
              >
                همه‌ی {cat.name} {carInfo.name}
                <span className="flex items-center gap-1 text-xs font-medium opacity-70">
                  {faNum(list.length)}+ کالا <ArrowLeft className="size-4" aria-hidden />
                </span>
              </Link>
            </div>
          )}
        </>
      )}
    </aside>
  );
}
