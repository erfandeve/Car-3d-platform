import Link from "next/link";
import { ChevronLeft, ChevronRight, PackageSearch, SlidersHorizontal, X } from "lucide-react";
import { getProducts } from "@/lib/catalog";
import { SORTS, type ProductQuery } from "@/lib/catalog-shared";
import { hrefWith } from "@/lib/query";
import { CARS, CATEGORIES, carBySlug, categoryBySlug, makerBySlug } from "@/lib/data/catalog-meta";
import { ProductCard } from "@/components/product/ProductCard";
import { cn, faNum, toman } from "@/lib/utils";
import { AutoSubmitForm, SortSelect } from "./FilterForm";

export async function ProductListing({ query, base, lockCategory }: { query: ProductQuery; base: string; lockCategory?: boolean }) {
  const { items, total, page, pages, brandFacet } = await getProducts(query);
  const car = query.car ? carBySlug(query.car) : undefined;
  const maker = query.maker ? makerBySlug(query.maker) : undefined;

  const chips: { label: string; href: string }[] = [];
  if (query.q) chips.push({ label: `«${query.q}»`, href: hrefWith(base, query, { q: undefined, page: undefined }) });
  if (maker) chips.push({ label: maker.name, href: hrefWith(base, query, { maker: undefined, page: undefined }) });
  if (car) chips.push({ label: car.name, href: hrefWith(base, query, { car: undefined, page: undefined }) });
  if (!lockCategory && query.category) chips.push({ label: categoryBySlug(query.category)!.name, href: hrefWith(base, query, { category: undefined, page: undefined }) });
  query.brands?.forEach((b) =>
    chips.push({ label: b, href: hrefWith(base, query, { brand: query.brands!.filter((x) => x !== b), page: undefined }) }),
  );
  if (query.min != null || query.max != null)
    chips.push({ label: `${query.min != null ? `از ${toman(query.min)}` : ""} ${query.max != null ? `تا ${toman(query.max)}` : ""}`, href: hrefWith(base, query, { min: undefined, max: undefined, page: undefined }) });
  if (query.inStock) chips.push({ label: "فقط موجود", href: hrefWith(base, query, { instock: undefined, page: undefined }) });

  const filters = (
    <AutoSubmitForm action={base} className="space-y-6">
      {query.q && <input type="hidden" name="q" value={query.q} />}
      {query.sort && <input type="hidden" name="sort" value={query.sort} />}
      {query.maker && <input type="hidden" name="maker" value={query.maker} />}
      <fieldset>
        <legend className="mb-2 text-sm font-bold text-ink-900">خودروی شما</legend>
        <select name="car" defaultValue={query.car ?? ""} aria-label="خودرو" className="h-11 w-full rounded-xl border border-ink-200 bg-white px-3 text-sm focus:border-brand-500 focus:outline-none">
          <option value="">همه‌ی خودروها</option>
          {CARS.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
      </fieldset>
      {!lockCategory && (
        <fieldset>
          <legend className="mb-2 text-sm font-bold text-ink-900">دسته‌بندی</legend>
          <div className="space-y-1">
            <Radio name="category" value="" checked={!query.category} label="همه" />
            {CATEGORIES.map((c) => <Radio key={c.slug} name="category" value={c.slug} checked={query.category === c.slug} label={c.name} />)}
          </div>
        </fieldset>
      )}
      {brandFacet.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-bold text-ink-900">برند</legend>
          <div className="max-h-56 space-y-1 overflow-y-auto pe-1">
            {brandFacet.map((b) => (
              <label key={b} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-ink-700 hover:bg-ink-50">
                <input type="checkbox" name="brand" value={b} defaultChecked={query.brands?.includes(b)} className="size-4 accent-brand-500" />
                <span className="ltr">{b}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className="mb-2 text-sm font-bold text-ink-900">محدوده‌ی قیمت (تومان)</legend>
        <div className="grid grid-cols-2 gap-2">
          <input name="min" inputMode="numeric" maxLength={10} defaultValue={query.min ?? ""} placeholder="از" aria-label="حداقل قیمت" className="h-11 rounded-xl border border-ink-200 px-3 text-sm focus:border-brand-500 focus:outline-none" />
          <input name="max" inputMode="numeric" maxLength={10} defaultValue={query.max ?? ""} placeholder="تا" aria-label="حداکثر قیمت" className="h-11 rounded-xl border border-ink-200 px-3 text-sm focus:border-brand-500 focus:outline-none" />
        </div>
      </fieldset>
      <label className="flex cursor-pointer items-center justify-between rounded-xl bg-ink-50 px-3 py-3 text-sm font-medium text-ink-800">
        فقط کالاهای موجود
        <input type="checkbox" name="instock" value="1" defaultChecked={query.inStock} className="size-4 accent-brand-500" />
      </label>
      <button type="submit" className="h-11 w-full rounded-xl bg-ink-900 text-sm font-bold text-white hover:bg-ink-800">اعمال فیلترها</button>
    </AutoSubmitForm>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-36 rounded-[var(--radius-card)] border border-ink-100 bg-white p-5">{filters}</div>
      </aside>

      <div className="min-w-0">
        <details className="group mb-4 rounded-2xl border border-ink-100 bg-white lg:hidden">
          <summary className="flex h-12 cursor-pointer list-none items-center gap-2 px-4 text-sm font-bold">
            <SlidersHorizontal className="size-4.5" aria-hidden /> فیلترها
            {chips.length > 0 && <span className="rounded-full bg-brand-500 px-2 text-xs text-white">{faNum(chips.length)}</span>}
          </summary>
          <div className="border-t border-ink-100 p-4">{filters}</div>
        </details>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-500"><b className="text-ink-900">{faNum(total)}</b> کالا{car ? <> سازگار با <b className="text-ink-900">{car.name}</b></> : maker && <> برای خودروهای <b className="text-ink-900">{maker.name}</b></>}</p>
          <SortSelect base={base} current={query.sort ?? "popular"} options={SORTS} hrefs={Object.fromEntries(Object.keys(SORTS).map((k) => [k, hrefWith(base, query, { sort: k === "popular" ? undefined : k, page: undefined })]))} />
        </div>

        {chips.length > 0 && (
          <ul className="mb-4 flex flex-wrap gap-2">
            {chips.map((c) => (
              <li key={c.label}>
                <Link href={c.href} className="flex h-8 items-center gap-1.5 rounded-full bg-ink-900 ps-3 pe-2 text-xs font-medium text-white hover:bg-ink-700" aria-label={`حذف فیلتر ${c.label}`}>
                  {c.label} <X className="size-3.5" aria-hidden />
                </Link>
              </li>
            ))}
            <li><Link href={base} className="flex h-8 items-center px-2 text-xs font-bold text-brand-600">حذف همه</Link></li>
          </ul>
        )}

        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-[var(--radius-card)] bg-white px-6 py-20 text-center">
            <PackageSearch className="size-12 text-ink-300" aria-hidden />
            <p className="font-bold text-ink-800">کالایی با این مشخصات پیدا نشد</p>
            <p className="max-w-sm text-sm text-ink-500">فیلترها را کمتر کنید یا با کارشناسان ما تماس بگیرید تا قطعه را برایتان پیدا کنیم.</p>
            <Link href={base} className="mt-2 rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-bold text-white">حذف فیلترها</Link>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {items.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}
          </ul>
        )}

        {pages > 1 && (
          <nav aria-label="صفحه‌بندی" className="mt-8 flex items-center justify-center gap-1.5">
            <PageLink href={hrefWith(base, query, { page: page > 2 ? String(page - 1) : undefined })} disabled={page <= 1} label="صفحه‌ی قبل"><ChevronRight className="size-4" aria-hidden /></PageLink>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <PageLink key={n} href={hrefWith(base, query, { page: n > 1 ? String(n) : undefined })} active={n === page} label={`صفحه‌ی ${n}`}>{faNum(n)}</PageLink>
            ))}
            <PageLink href={hrefWith(base, query, { page: String(page + 1) })} disabled={page >= pages} label="صفحه‌ی بعد"><ChevronLeft className="size-4" aria-hidden /></PageLink>
          </nav>
        )}
      </div>
    </div>
  );
}

function Radio({ name, value, checked, label }: { name: string; value: string; checked: boolean; label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-ink-700 hover:bg-ink-50">
      <input type="radio" name={name} value={value} defaultChecked={checked} className="size-4 accent-brand-500" />
      {label}
    </label>
  );
}

function PageLink({ href, children, active, disabled, label }: { href: string; children: React.ReactNode; active?: boolean; disabled?: boolean; label: string }) {
  if (disabled) return <span className="grid size-10 place-items-center rounded-xl text-ink-300" aria-hidden>{children}</span>;
  return (
    <Link href={href} aria-label={label} aria-current={active ? "page" : undefined}
      className={cn("grid size-10 place-items-center rounded-xl text-sm font-bold transition", active ? "bg-ink-900 text-white" : "bg-white text-ink-700 hover:bg-ink-100")}>
      {children}
    </Link>
  );
}

export function ListingSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]" aria-busy="true" aria-label="در حال بارگذاری">
      <div className="hidden h-[520px] animate-pulse rounded-[var(--radius-card)] bg-white lg:block" />
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <li key={i} className="aspect-[3/4.4] animate-pulse rounded-[var(--radius-card)] bg-white" />
        ))}
      </ul>
    </div>
  );
}
