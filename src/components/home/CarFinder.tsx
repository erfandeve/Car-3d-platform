import Form from "next/form";
import { Car as CarIcon, Search } from "lucide-react";
import { CARS, CATEGORIES } from "@/lib/data/catalog-meta";

const select =
  "h-12 w-full appearance-none rounded-xl border border-ink-200 bg-white bg-[length:16px] bg-[left_14px_center] bg-no-repeat px-4 text-sm font-medium text-ink-800 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10";
const chevron = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238d8d88' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
};

export function CarFinder() {
  return (
    <section id="find-by-car" aria-labelledby="finder-title" className="relative z-10 -mt-px scroll-mt-28 bg-ink-950 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white p-5 shadow-[0_30px_60px_-30px_rgba(0,0,0,.5)] sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="flex items-center gap-3 lg:w-64">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                <CarIcon className="size-6" aria-hidden />
              </span>
              <div>
                <h2 id="finder-title" className="font-extrabold text-ink-900">قطعه‌ی مخصوص خودروی شما</h2>
                <p className="text-xs text-ink-500">فقط قطعات سازگار نمایش داده می‌شود</p>
              </div>
            </div>
            <Form action="/products" className="grid flex-1 gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <label className="sr-only" htmlFor="finder-car">خودرو</label>
              <select id="finder-car" name="car" className={select} style={chevron} defaultValue="" required>
                <option value="" disabled>انتخاب خودرو…</option>
                {CARS.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name} — {c.maker}</option>
                ))}
              </select>
              <label className="sr-only" htmlFor="finder-cat">دسته‌بندی</label>
              <select id="finder-cat" name="category" className={select} style={chevron} defaultValue="">
                <option value="">همه‌ی دسته‌بندی‌ها</option>
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
              <button type="submit" className="flex h-12 items-center justify-center gap-2 rounded-xl bg-ink-900 px-6 text-sm font-bold text-white transition hover:bg-brand-500">
                <Search className="size-4.5" aria-hidden />
                پیدا کن
              </button>
            </Form>
          </div>
        </div>
      </div>
    </section>
  );
}
