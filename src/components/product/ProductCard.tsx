import Link from "next/link";
import type { ProductSummary } from "@/lib/data/types";
import { categoryBySlug } from "@/lib/data/catalog-meta";
import { cn, faNum } from "@/lib/utils";
import { ProductThumb } from "./ProductThumb";
import { Price } from "./Price";
import { Rating } from "./Rating";
import { AddToCartButton, WishlistButton } from "./CartButtons";

export function ProductCard({ product, className, priority }: { product: ProductSummary; className?: string; priority?: boolean }) {
  const cat = categoryBySlug(product.category);
  const out = product.stock <= 0;
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-ink-100 bg-white transition duration-300 hover:-translate-y-0.5 hover:border-ink-200 hover:shadow-[0_18px_40px_-24px_rgba(20,20,30,.35)]",
        className,
      )}
    >
      <div className="relative aspect-square overflow-hidden bg-gradient-to-b from-ink-50 to-ink-100/70">
        <Link href={`/product/${product.slug}`} aria-label={product.name} tabIndex={-1} className={cn("absolute inset-0", product.image ? "p-3" : "p-7")}>
          <ProductThumb
            image={product.image}
            art={product.art}
            name={product.name}
            priority={priority}
            className="transition duration-500 group-hover:scale-[1.06]"
          />
        </Link>
        <div className="pointer-events-none absolute start-3 top-3 flex flex-col items-start gap-1">
          {product.tags.includes("original") && (
            <span className="rounded-full bg-ink-900 px-2 py-0.5 text-[10px] font-bold text-white">اصلی</span>
          )}
          {product.tags.includes("new") && (
            <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">جدید</span>
          )}
        </div>
        <WishlistButton product={product} className="absolute end-3 top-3" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] text-ink-500">
          <span className="truncate">{cat?.short}{product.brand && <> · <span className="font-medium ltr inline-block">{product.brand}</span></>}</span>
          <Rating value={product.rating} count={product.reviews} />
        </div>
        <h3 className="line-clamp-2 min-h-[2.75rem] text-sm font-bold leading-relaxed text-ink-900">
          <Link href={`/product/${product.slug}`} prefetch={priority ? true : undefined} className="after:absolute after:inset-0 after:content-[''] focus:outline-none">
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          {out ? <span className="text-sm font-bold text-ink-400">ناموجود</span> : <Price price={product.price} compareAt={product.compareAt} />}
          <AddToCartButton product={product} compact disabled={out} />
        </div>
        {!out && product.stock <= 5 && (
          <p className="text-[11px] font-medium text-brand-600">فقط {faNum(product.stock)} عدد در انبار</p>
        )}
      </div>
    </article>
  );
}
