"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ImagePlus, Star, X } from "lucide-react";
import { imageUrl, MAX_IMAGES } from "@/lib/images";
import { cn } from "@/lib/utils";

/**
 * Fotos eines Produkts: vorhandene Bilder (entfernen, als Hauptbild setzen, nach vorn schieben)
 * und neue Dateien mit Vorschau. Die Reihenfolge wird über versteckte Felder „keepImages“ übertragen.
 */
export function ImagesField({ initial }: { initial: string[] }) {
  const [kept, setKept] = useState(initial);
  const [previews, setPreviews] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews]);

  const onFiles = (list: FileList | null) => {
    const files = [...(list ?? [])];
    setPreviews(files.map((f) => URL.createObjectURL(f)));
  };
  const move = (i: number, to: number) =>
    setKept((k) => {
      const n = [...k];
      const [x] = n.splice(i, 1);
      n.splice(to, 0, x);
      return n;
    });
  const total = kept.length + previews.length;

  return (
    <section className="rounded-[var(--radius-card)] bg-white p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-bold text-ink-800">تصاویر کالا</p>
        <span className={cn("text-xs", total > MAX_IMAGES ? "font-bold text-danger" : "text-ink-400")}>
          {total} از {MAX_IMAGES} · JPG، PNG یا WebP تا ۸ مگابایت · تصویر اول، تصویر اصلی است
        </span>
      </div>

      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {kept.map((id, i) => (
          <li key={id} className={cn("group relative aspect-square overflow-hidden rounded-xl border-2 bg-ink-50", i === 0 ? "border-brand-500" : "border-ink-100")}>
            <input type="hidden" name="keepImages" value={id} />
            {/* eslint-disable-next-line @next/next/no-img-element -- eigene, bereits optimierte WebP-Dateien */}
            <img src={imageUrl(id, "sm")} alt="" className="size-full object-contain" />
            {i === 0 && <span className="absolute start-1.5 top-1.5 rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-bold text-white">اصلی</span>}
            <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between gap-1 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
              <button type="button" onClick={() => setKept((k) => k.filter((x) => x !== id))} className="grid size-7 place-items-center rounded-lg bg-white text-danger shadow" aria-label="حذف تصویر">
                <X className="size-4" aria-hidden />
              </button>
              {i > 0 && (
                <span className="flex gap-1">
                  <button type="button" onClick={() => move(i, i - 1)} className="grid size-7 place-items-center rounded-lg bg-white shadow" aria-label="جابه‌جایی به جلو">
                    <ArrowRight className="size-4" aria-hidden />
                  </button>
                  <button type="button" onClick={() => move(i, 0)} className="grid size-7 place-items-center rounded-lg bg-white text-brand-600 shadow" aria-label="تصویر اصلی شود">
                    <Star className="size-4" aria-hidden />
                  </button>
                </span>
              )}
            </div>
          </li>
        ))}
        {previews.map((src, i) => (
          <li key={src} className="relative aspect-square overflow-hidden rounded-xl border-2 border-dashed border-emerald-400 bg-ink-50">
            {/* eslint-disable-next-line @next/next/no-img-element -- lokale Vorschau (blob:) */}
            <img src={src} alt="" className="size-full object-contain" />
            <span className="absolute start-1.5 top-1.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">{kept.length === 0 && i === 0 ? "اصلی · جدید" : "جدید"}</span>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex aspect-square w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-ink-200 text-ink-500 transition hover:border-brand-500 hover:text-brand-600"
          >
            <ImagePlus className="size-6" aria-hidden />
            <span className="text-xs font-bold">{previews.length ? "انتخاب دوباره" : "افزودن تصویر"}</span>
          </button>
        </li>
      </ul>
      <input
        ref={fileRef}
        type="file"
        name="newImages"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => onFiles(e.target.files)}
      />
      {previews.length > 0 && <p className="mt-2 text-xs text-ink-500">تصاویر جدید بعد از «ذخیره‌ی کالا» بارگذاری می‌شوند.</p>}
    </section>
  );
}
