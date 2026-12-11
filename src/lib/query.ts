import { CARS, CATEGORIES, MAKERS } from "./data/catalog-meta";
import { SORTS, type ProductQuery, type SortKey } from "./catalog-shared";
import { toEnDigits } from "./utils";

type SP = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const toInt = (raw: string | undefined, min: number, max: number) => {
  const v = raw ? toEnDigits(raw).replace(/[,٬\s]/g, "") : raw;
  if (!v || !/^\d{1,10}$/.test(v)) return undefined;
  const n = Number(v);
  return n >= min && n <= max ? n : undefined;
};

/** پاک‌سازی و اعتبارسنجی پارامترهای URL — هر مقدار ناشناخته دور ریخته می‌شود */
export function parseQuery(sp: SP, fixed?: Partial<ProductQuery>): ProductQuery {
  const q = first(sp.q)?.trim().slice(0, 80) || undefined;
  const category = first(sp.category);
  const car = first(sp.car);
  const maker = first(sp.maker);
  const sort = first(sp.sort);
  const brandsRaw = sp.brand;
  const brands = (Array.isArray(brandsRaw) ? brandsRaw : brandsRaw ? [brandsRaw] : [])
    .map((b) => b.slice(0, 40))
    .filter((b) => /^[\p{L}\p{N} .\-]+$/u.test(b))
    .slice(0, 12);
  return {
    q,
    category: CATEGORIES.some((c) => c.slug === category) ? category : undefined,
    car: CARS.some((c) => c.slug === car) ? car : undefined,
    maker: MAKERS.some((m) => m.slug === maker) ? maker : undefined,
    brands: brands.length ? brands : undefined,
    min: toInt(first(sp.min), 0, 1_000_000_000),
    max: toInt(first(sp.max), 0, 1_000_000_000),
    inStock: first(sp.instock) === "1",
    sort: sort && sort in SORTS ? (sort as SortKey) : undefined,
    page: toInt(first(sp.page), 1, 999),
    ...fixed,
  };
}

/** ساخت آدرس با حفظ فیلترهای فعلی */
export function hrefWith(base: string, q: ProductQuery, patch: Partial<Record<string, string | string[] | undefined>>) {
  const p = new URLSearchParams();
  const cur: Record<string, string | string[] | undefined> = {
    q: q.q,
    category: base.startsWith("/category/") ? undefined : q.category,
    car: q.car,
    maker: q.maker,
    brand: q.brands,
    min: q.min?.toString(),
    max: q.max?.toString(),
    instock: q.inStock ? "1" : undefined,
    sort: q.sort,
    page: q.page && q.page > 1 ? String(q.page) : undefined,
    ...patch,
  };
  for (const [k, v] of Object.entries(cur)) {
    if (v == null || v === "") continue;
    (Array.isArray(v) ? v : [v]).forEach((x) => p.append(k, x));
  }
  const s = p.toString();
  return s ? `${base}?${s}` : base;
}
