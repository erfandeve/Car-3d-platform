import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  // چرخ‌دنده + حرف «م»
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path
        fill="currentColor"
        d="M24 3l3.2 4.6 5.4-1.4.9 5.6 5.4 1.6-1.6 5.3 4.4 3.5-3.8 4.2 2.2 5.2-5.4 1.9-.3 5.6-5.6-.4-2.6 5-4.8-2.9-4.8 2.9-2.6-5-5.6.4-.3-5.6-5.4-1.9 2.2-5.2L4.3 22.3l4.4-3.5-1.6-5.3 5.4-1.6.9-5.6 5.4 1.4z"
      />
      <circle cx="24" cy="24" r="12.5" fill="var(--logo-hole, #fff)" />
      <path
        d="M17.5 27.5v-5.2a3.2 3.2 0 0 1 6.4 0v5.2m0-5.2a3.2 3.2 0 0 1 6.4 0v5.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ dark = false, className }: { dark?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)} aria-label="لوازم یدکی مرادی — صفحه‌ی اصلی">
      <LogoMark
        className={cn("size-10 text-brand-500", dark ? "[--logo-hole:#15161a]" : "[--logo-hole:#fff]")}
      />
      <span className="flex flex-col leading-none">
        <span className={cn("text-[11px] font-medium", dark ? "text-white/60" : "text-ink-500")}>لوازم یدکی</span>
        <span className={cn("text-xl font-black tracking-tight", dark ? "text-white" : "text-ink-900")}>مرادی</span>
      </span>
    </Link>
  );
}
