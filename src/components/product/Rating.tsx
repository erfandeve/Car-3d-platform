import { Star } from "lucide-react";
import { faNum } from "@/lib/utils";

export function Rating({ value, count }: { value: number; count?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-ink-600" aria-label={`امتیاز ${value} از ۵`}>
      <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden />
      <b className="font-bold text-ink-800">{faNum(value)}</b>
      {count != null && <span className="text-ink-400">({faNum(count)})</span>}
    </span>
  );
}
