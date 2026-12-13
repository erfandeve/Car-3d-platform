"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CARS, CATEGORIES } from "@/lib/data/catalog-meta";
import { cn } from "@/lib/utils";
import { saveProduct, type FormState } from "../actions";
import { PART_ARTS } from "../part-arts";
import { ImagesField } from "./ImagesField";

export type ProductFormValues = {
  name: string; slug: string; brand: string; category: string; price: number | ""; compareAt: number | "";
  stock: number | ""; partNumber: string; origin: string; warranty: string; art: string; description: string;
  specs: string; cars: string[]; tags: string[]; active: boolean; images: string[];
};

const TAGS = [
  { v: "bestseller", l: "پرفروش" },
  { v: "new", l: "جدید" },
  { v: "original", l: "اصل" },
];

const input = (err?: string) =>
  cn("h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none focus:border-brand-500", err ? "border-danger" : "border-ink-200");

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold text-ink-800">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs text-danger">{error}</span> : hint && <span className="mt-1 block text-xs text-ink-400">{hint}</span>}
    </label>
  );
}

export function ProductForm({ id, values: initial }: { id: string | null; values: ProductFormValues }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProduct.bind(null, id), undefined);
  const err = (k: string) => state?.fields?.[k];
  // پس از خطا، React فرم را ریست می‌کند؛ مقادیر ارسالی را دوباره به‌عنوان پیش‌فرض نشان می‌دهیم
  const values = { ...initial, ...(state?.values as Partial<ProductFormValues> | undefined) };

  return (
    <form action={action} className="space-y-5">
      {state?.error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-danger">{state.error}</p>}

      <section className="grid gap-4 rounded-[var(--radius-card)] bg-white p-5 md:grid-cols-2">
        <Field error={err("name")} label="نام کالا"><input name="name" defaultValue={values.name} required className={input(err("name"))} /></Field>
        <Field error={err("slug")} label="نامک (آدرس صفحه)" hint="مثلاً oil-filter-sakura-c1809"><input name="slug" defaultValue={values.slug} required dir="ltr" className={input(err("slug"))} /></Field>
        <Field error={err("brand")} label="برند"><input name="brand" defaultValue={values.brand} required className={input(err("brand"))} /></Field>
        <Field error={err("partNumber")} label="شماره فنی"><input name="partNumber" defaultValue={values.partNumber} required dir="ltr" className={input(err("partNumber"))} /></Field>
        <Field error={err("category")} label="دسته">
          <select name="category" defaultValue={values.category} className={input(err("category"))}>
            <option value="">انتخاب کنید</option>
            {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </Field>
        <Field error={err("art")} label="آیکون (وقتی تصویری نیست)">
          <select name="art" defaultValue={values.art} className={input(err("art"))}>
            {PART_ARTS.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </Field>
      </section>

      {/* React leert das Formular nach jeder Aktion (auch das Dateifeld) → Bildauswahl neu aufbauen */}
      <ImagesField key={`${initial.images.join()}|${state?.error ?? ""}`} initial={initial.images} />

      <section className="grid gap-4 rounded-[var(--radius-card)] bg-white p-5 md:grid-cols-3">
        <Field error={err("price")} label="قیمت (تومان)"><input name="price" inputMode="numeric" defaultValue={values.price} required dir="ltr" className={input(err("price"))} /></Field>
        <Field error={err("compareAt")} label="قیمت قبل از تخفیف" hint="خالی = بدون تخفیف"><input name="compareAt" inputMode="numeric" defaultValue={values.compareAt} dir="ltr" className={input(err("compareAt"))} /></Field>
        <Field error={err("stock")} label="موجودی انبار"><input name="stock" inputMode="numeric" defaultValue={values.stock} required dir="ltr" className={input(err("stock"))} /></Field>
        <Field error={err("origin")} label="کشور سازنده"><input name="origin" defaultValue={values.origin} required className={input(err("origin"))} /></Field>
        <Field error={err("warranty")} label="گارانتی"><input name="warranty" defaultValue={values.warranty} required className={input(err("warranty"))} /></Field>
        <div className="flex flex-col justify-end gap-2 pb-1">
          <span className="text-sm font-bold text-ink-800">برچسب‌ها</span>
          <div className="flex flex-wrap gap-3">
            {TAGS.map((t) => (
              <label key={t.v} className="flex items-center gap-1.5 text-sm"><input type="checkbox" name="tags" value={t.v} defaultChecked={values.tags.includes(t.v)} /> {t.l}</label>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-[var(--radius-card)] bg-white p-5">
        <p className="mb-3 text-sm font-bold text-ink-800">خودروهای سازگار</p>
        <div className="flex flex-wrap gap-2">
          {CARS.map((c) => (
            <label key={c.slug} className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-ink-200 px-3 py-1.5 text-sm has-checked:border-brand-500 has-checked:bg-brand-50">
              <input type="checkbox" name="cars" value={c.slug} defaultChecked={values.cars.includes(c.slug)} className="accent-brand-500" /> {c.name}
              <span className="text-xs text-ink-400">{c.maker}</span>
            </label>
          ))}
        </div>
        {err("cars") && <p className="mt-2 text-xs text-danger">{err("cars")}</p>}
      </section>

      <section className="grid gap-4 rounded-[var(--radius-card)] bg-white p-5 md:grid-cols-2">
        <Field error={err("description")} label="توضیحات">
          <textarea name="description" defaultValue={values.description} rows={8} required className={cn(input(err("description")), "h-auto py-2 leading-7")} />
        </Field>
        <Field error={err("specs")} label="مشخصات فنی" hint="هر خط یک مشخصه، به شکل «عنوان: مقدار»">
          <textarea name="specs" defaultValue={values.specs} rows={8} className={cn(input(err("specs")), "h-auto py-2 leading-7")} />
        </Field>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" name="active" defaultChecked={values.active} /> نمایش در فروشگاه</label>
        <Button type="submit" size="lg" className="ms-auto" disabled={pending}>
          {pending && <Loader2 className="size-5 animate-spin" aria-hidden />} ذخیره‌ی کالا
        </Button>
      </div>
    </form>
  );
}
