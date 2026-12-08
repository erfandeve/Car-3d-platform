"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { ProductSummary } from "@/lib/data/types";
import { ProductCard } from "./ProductCard";

export function ProductSlider({ products, label }: { products: ProductSummary[]; label: string }) {
  const [ref, api] = useEmblaCarousel({ direction: "rtl", align: "start", dragFree: true, containScroll: "trimSnaps" });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    if (!api) return;
    setCanPrev(api.canScrollPrev());
    setCanNext(api.canScrollNext());
  }, [api]);

  useEffect(() => {
    if (!api) return;
    const raf = requestAnimationFrame(update);
    api.on("select", update).on("reInit", update).on("scroll", update);
    return () => {
      cancelAnimationFrame(raf);
      api.off("select", update).off("reInit", update).off("scroll", update);
    };
  }, [api, update]);

  return (
    <div className="relative" role="region" aria-roledescription="carousel" aria-label={label}>
      <div ref={ref} className="overflow-hidden" dir="rtl">
        <div className="-ms-4 flex touch-pan-y py-2">
          {products.map((p, i) => (
            <div
              key={p.id}
              className="min-w-0 shrink-0 grow-0 basis-[72%] ps-4 sm:basis-[42%] md:basis-[32%] lg:basis-1/4 xl:basis-1/5"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} از ${products.length}`}
            >
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>
      <SliderArrow side="prev" disabled={!canPrev} onClick={() => api?.scrollPrev()} />
      <SliderArrow side="next" disabled={!canNext} onClick={() => api?.scrollNext()} />
    </div>
  );
}

function SliderArrow({ side, disabled, onClick }: { side: "prev" | "next"; disabled: boolean; onClick: () => void }) {
  const Icon = side === "prev" ? ChevronRight : ChevronLeft;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={side === "prev" ? "قبلی" : "بعدی"}
      className={`absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-ink-100 bg-white text-ink-800 shadow-lg transition hover:bg-ink-900 hover:text-white disabled:opacity-0 md:grid ${
        side === "prev" ? "-start-5" : "-end-5"
      }`}
    >
      <Icon className="size-5" aria-hidden />
    </button>
  );
}
