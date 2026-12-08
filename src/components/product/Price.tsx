import { cn, discountPercent, faNum } from "@/lib/utils";

export function Price({
  price,
  compareAt,
  size = "md",
  className,
}: {
  price: number;
  compareAt?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const off = discountPercent(price, compareAt);
  return (
    <div className={cn("flex flex-col items-start gap-0.5", className)}>
      {off > 0 && (
        <div className="flex items-center gap-2">
          <del className="text-xs text-ink-400">{faNum(compareAt!)}</del>
          <span className="rounded-md bg-brand-500 px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">
            ٪{faNum(off)}
          </span>
        </div>
      )}
      <p className={cn("font-extrabold text-ink-900", size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-base")}>
        {faNum(price)} <span className="text-xs font-medium text-ink-500">تومان</span>
      </p>
    </div>
  );
}
