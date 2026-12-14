import Link from "next/link";
import { ArrowLeft, ChevronDown } from "lucide-react";
import type { MakerMenuData } from "@/lib/catalog";
import { ProductThumb } from "@/components/product/ProductThumb";
import { faNum, toman } from "@/lib/utils";

/**
 * آیتم منوی یک خودروساز (ایران‌خودرو / سایپا): با hover باز می‌شود و خودروها
 * و پرفروش‌ترین قطعات همان خودروساز را نشان می‌دهد. فقط CSS؛ بدون جاوااسکریپت سمت کاربر.
 */
export function MakerMenu({ maker }: { maker: MakerMenuData[number] }) {
  return (
    <div className="group relative">
      <Link
        href={`/lavazem-yadaki/${maker.slug === "ikco" ? "iran-khodro" : "saipa"}`}
        className="flex h-12 items-center gap-1.5 rounded-lg px-3 font-bold text-ink-900 hover:text-brand-600 group-hover:text-brand-600"
        aria-haspopup="true"
      >
        {maker.name}
        <ChevronDown className="size-4 transition group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden />
      </Link>

      <div className="invisible absolute start-0 top-full z-10 w-[680px] translate-y-2 rounded-2xl border border-ink-100 bg-white p-4 opacity-0 shadow-2xl transition duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 font-black text-ink-900">
            <span className="grid h-7 place-items-center rounded-lg bg-brand-500 px-2 text-[10px] font-black tracking-wide text-white" dir="ltr">
              {maker.latin}
            </span>
            قطعات خودروهای {maker.name}
          </p>
          <Link href={`/lavazem-yadaki/${maker.slug === "ikco" ? "iran-khodro" : "saipa"}`} className="flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700">
            مشاهده‌ی همه ({faNum(maker.total)})
            <ArrowLeft className="size-3.5" aria-hidden />
          </Link>
        </div>

        <ul className="mb-3 flex flex-wrap gap-1.5">
          {maker.cars.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/products?car=${c.slug}`}
                className="flex h-8 items-center gap-1.5 rounded-lg border border-ink-200 px-3 text-xs font-bold text-ink-700 transition hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700"
              >
                {c.name}
                <span className="font-medium text-ink-400">{faNum(c.count)}</span>
              </Link>
            </li>
          ))}
        </ul>

        <ul className="grid grid-cols-3 gap-2 border-t border-ink-100 pt-3">
          {maker.products.map((p) => (
            <li key={p.id}>
              <Link href={`/product/${p.slug}`} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-ink-50">
                <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-ink-50 p-2">
                  <ProductThumb image={p.image} art={p.art} name={p.name} />
                </span>
                <span className="min-w-0">
                  <span className="line-clamp-2 text-xs font-bold leading-5 text-ink-800">{p.name}</span>
                  <span className="mt-0.5 block text-xs font-extrabold text-ink-900">{toman(p.price)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
