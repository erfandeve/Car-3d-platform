/* eslint-disable @next/next/no-img-element -- kleines, festes Logo; next/image brächte keinen Vorteil */
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Logo «Moradi Auto Parts» (Datei unter /public/brand; helle Variante für dunklen Hintergrund). */
export function LogoImage({ dark = false, className }: { dark?: boolean; className?: string }) {
  return (
    <img
      src={dark ? "/brand/logo-light.webp" : "/brand/logo.webp"}
      alt="لوازم یدکی مرادی (مرادی کار)"
      width={370}
      height={200}
      fetchPriority="high"
      className={cn("h-11 w-auto", className)}
    />
  );
}

export function Logo({ dark = false, className }: { dark?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)} aria-label="لوازم یدکی مرادی — صفحه‌ی اصلی">
      <LogoImage dark={dark} />
      <span className="hidden flex-col leading-none sm:flex">
        <span className={cn("text-[11px] font-medium", dark ? "text-white/60" : "text-ink-500")}>لوازم یدکی</span>
        <span className={cn("text-lg font-black tracking-tight", dark ? "text-white" : "text-ink-900")}>مرادی کار</span>
      </span>
    </Link>
  );
}
