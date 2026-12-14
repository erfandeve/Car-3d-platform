"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CreditCard, Loader2, Lock, MapPin, Package, Tag, Truck, Wallet } from "lucide-react";
import { addressSchema } from "@/lib/validation";
import { PROVINCES } from "@/lib/data/catalog-meta";
import { SHIPPING_METHODS, computeTotals, type ShippingMethod } from "@/lib/pricing";
import { useCart, cartSubtotal } from "@/store/cart";
import { useAuth, useToast } from "@/store/misc";
import { postJson } from "@/lib/client/api";
import { Field, inputClass } from "@/components/ui/Field";
import { Button, buttonClass } from "@/components/ui/Button";
import { ProductThumb } from "@/components/product/ProductThumb";
import { cn, faNum, toman } from "@/lib/utils";

const formSchema = z.object({
  address: addressSchema,
  shipping: z.enum(["post", "tipax", "courier"]),
  payment: z.enum(["online", "cod"]),
  note: z.string().max(300, "توضیحات طولانی است.").optional(),
});
type FormIn = z.input<typeof formSchema>;
type FormOut = z.output<typeof formSchema>;

export function CheckoutForm() {
  const router = useRouter();
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const user = useAuth((s) => s.user);
  const push = useToast((s) => s.push);
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string>();
  const [serverError, setServerError] = useState<string>();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(formSchema),
    defaultValues: { shipping: "post", payment: "online", address: { province: "خراسان رضوی" } as FormIn["address"] },
  });

  // پر کردن خودکار نام و شماره‌ی کاربر
  useEffect(() => {
    if (user && !getValues("address.receiver")) {
      setValue("address.receiver", user.name);
      setValue("address.phone", user.phone);
    }
  }, [user, getValues, setValue]);

  const shipping = watch("shipping") as ShippingMethod;
  const payment = watch("payment");
  const subtotal = cartSubtotal(lines);
  const totals = computeTotals(subtotal, shipping, appliedCoupon);

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-[var(--radius-card)] bg-white px-6 py-20 text-center">
        <Package className="size-14 text-ink-200" aria-hidden />
        <p className="text-lg font-bold">سبد خرید شما خالی است</p>
        <Link href="/products" className={buttonClass("primary", "lg")}>مشاهده‌ی محصولات</Link>
      </div>
    );
  }

  const onSubmit = async (data: FormOut) => {
    setServerError(undefined);
    const res = await postJson<{ redirect?: string }>("/api/orders", {
      items: lines.map((l) => ({ id: l.id, qty: l.qty })),
      address: data.address,
      shipping: data.shipping,
      payment: data.payment,
      coupon: appliedCoupon,
      note: data.note || undefined,
    });
    if (res.status === 401) {
      router.push("/login?next=/checkout");
      return;
    }
    if (!res.ok || !res.data.redirect) {
      setServerError(res.message ?? "ثبت سفارش ناموفق بود.");
      return;
    }
    clear();
    push("سفارش شما ثبت شد");
    // درگاه بانکی آدرس خارجی است → ناوبری کامل
    if (/^https?:\/\//.test(res.data.redirect)) window.location.assign(res.data.redirect);
    else router.push(res.data.redirect);
  };

  const e = errors.address;
  const radioCard = (checked: boolean) =>
    cn("flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition", checked ? "border-brand-500 bg-brand-50/50" : "border-ink-100 hover:border-ink-200");

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <section className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6" aria-labelledby="addr-h">
          <h2 id="addr-h" className="mb-5 flex items-center gap-2 text-lg font-extrabold"><MapPin className="size-5 text-brand-500" aria-hidden /> نشانی تحویل</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="نام و نام خانوادگی تحویل‌گیرنده" htmlFor="receiver" error={e?.receiver?.message}>
              <input id="receiver" autoComplete="name" maxLength={60} className={inputClass} aria-invalid={!!e?.receiver} aria-describedby="receiver-error" {...register("address.receiver")} />
            </Field>
            <Field label="شماره موبایل" htmlFor="phone" error={e?.phone?.message}>
              <input id="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={13} placeholder="09xxxxxxxxx" className={inputClass} aria-invalid={!!e?.phone} aria-describedby="phone-error" {...register("address.phone")} />
            </Field>
            <Field label="استان" htmlFor="province" error={e?.province?.message}>
              <select id="province" className={inputClass} aria-invalid={!!e?.province} {...register("address.province")}>
                {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="شهر" htmlFor="city" error={e?.city?.message}>
              <input id="city" autoComplete="address-level2" maxLength={40} className={inputClass} aria-invalid={!!e?.city} {...register("address.city")} />
            </Field>
            <Field label="نشانی کامل" htmlFor="address" error={e?.address?.message} className="sm:col-span-2">
              <textarea id="address" rows={3} autoComplete="street-address" maxLength={250} className={cn(inputClass, "h-auto py-3")} aria-invalid={!!e?.address} {...register("address.address")} />
            </Field>
            <Field label="کد پستی" htmlFor="postal" error={e?.postalCode?.message} hint="۱۰ رقم، بدون خط تیره">
              <input id="postal" inputMode="numeric" autoComplete="postal-code" maxLength={10} className={inputClass} aria-invalid={!!e?.postalCode} {...register("address.postalCode")} />
            </Field>
          </div>
        </section>

        <section className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6" aria-labelledby="ship-h">
          <h2 id="ship-h" className="mb-5 flex items-center gap-2 text-lg font-extrabold"><Truck className="size-5 text-brand-500" aria-hidden /> روش ارسال</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {(Object.entries(SHIPPING_METHODS) as [ShippingMethod, (typeof SHIPPING_METHODS)[ShippingMethod]][]).map(([k, m]) => (
              <label key={k} className={radioCard(shipping === k)}>
                <input type="radio" value={k} className="mt-1 size-4 accent-brand-500" {...register("shipping")} />
                <span>
                  <span className="block text-sm font-bold">{m.label}</span>
                  <span className="block text-xs text-ink-500">{m.eta}</span>
                  <span className="mt-1 block text-xs font-bold text-ink-700">{totals.shippingCost === 0 ? "رایگان" : toman(m.cost)}</span>
                </span>
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6" aria-labelledby="pay-h">
          <h2 id="pay-h" className="mb-5 flex items-center gap-2 text-lg font-extrabold"><CreditCard className="size-5 text-brand-500" aria-hidden /> روش پرداخت</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={radioCard(payment === "online")}>
              <input type="radio" value="online" className="mt-1 size-4 accent-brand-500" {...register("payment")} />
              <span>
                <span className="flex items-center gap-1.5 text-sm font-bold"><CreditCard className="size-4" aria-hidden /> پرداخت اینترنتی</span>
                <span className="block text-xs leading-6 text-ink-500">پرداخت امن با همه‌ی کارت‌های عضو شتاب</span>
              </span>
            </label>
            <label className={radioCard(payment === "cod")}>
              <input type="radio" value="cod" className="mt-1 size-4 accent-brand-500" {...register("payment")} />
              <span>
                <span className="flex items-center gap-1.5 text-sm font-bold"><Wallet className="size-4" aria-hidden /> پرداخت در محل</span>
                <span className="block text-xs leading-6 text-ink-500">پرداخت با کارتخوان هنگام تحویل (فقط مشهد)</span>
              </span>
            </label>
          </div>
          <Field label="توضیحات سفارش (اختیاری)" htmlFor="note" error={errors.note?.message} className="mt-4">
            <textarea id="note" rows={2} maxLength={300} className={cn(inputClass, "h-auto py-3")} placeholder="مثلاً: VIN خودرو یا ساعت مناسب تحویل" {...register("note")} />
          </Field>
        </section>
      </div>

      <aside className="h-fit space-y-4 rounded-[var(--radius-card)] bg-white p-5 lg:sticky lg:top-36" aria-label="خلاصه‌ی سفارش">
        <h2 className="font-extrabold">سفارش شما ({faNum(lines.length)} قلم)</h2>
        <ul className="max-h-60 space-y-3 overflow-y-auto">
          {lines.map((l) => (
            <li key={l.id} className="flex items-center gap-3">
              <span className="relative size-12 shrink-0 rounded-xl bg-ink-50 p-1.5">
                <ProductThumb image={l.image} art={l.art} name={l.name} />
                <span className="absolute -end-1 -top-1 grid size-5 place-items-center rounded-full bg-ink-900 text-[10px] font-bold text-white">{faNum(l.qty)}</span>
              </span>
              <span className="line-clamp-2 flex-1 text-xs leading-5">{l.name}</span>
              <span className="text-xs font-bold">{toman(l.price * l.qty)}</span>
            </li>
          ))}
        </ul>

        <div className="border-t border-ink-100 pt-4">
          <label htmlFor="coupon" className="mb-2 flex items-center gap-1.5 text-sm font-bold"><Tag className="size-4" aria-hidden /> کد تخفیف</label>
          <div className="flex gap-2">
            <input id="coupon" value={coupon} onChange={(ev) => setCoupon(ev.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 20))} placeholder="مثلاً MORADI10" className={cn(inputClass, "ltr h-11")} />
            <Button type="button" variant="dark" onClick={() => {
              const r = computeTotals(subtotal, shipping, coupon);
              if (r.couponError) { push(r.couponError, "err"); setAppliedCoupon(undefined); }
              else { setAppliedCoupon(coupon); push("کد تخفیف اعمال شد"); }
            }} disabled={!coupon}>اعمال</Button>
          </div>
          {appliedCoupon && totals.couponLabel && <p className="mt-2 text-xs font-bold text-success">{totals.couponLabel}</p>}
        </div>

        <dl className="space-y-2.5 border-t border-ink-100 pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-ink-500">جمع کالاها</dt><dd>{toman(totals.subtotal)}</dd></div>
          {totals.discount > 0 && <div className="flex justify-between text-success"><dt>تخفیف</dt><dd>−{toman(totals.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-ink-500">هزینه‌ی ارسال</dt><dd>{totals.shippingCost ? toman(totals.shippingCost) : "رایگان"}</dd></div>
          <div className="flex items-center justify-between border-t border-ink-100 pt-3">
            <dt className="font-bold">مبلغ قابل پرداخت</dt>
            <dd className="text-xl font-black">{toman(totals.total)}</dd>
          </div>
        </dl>

        {serverError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-danger">{serverError}</p>}

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Lock className="size-4.5" aria-hidden />}
          {payment === "online" ? "پرداخت و ثبت سفارش" : "ثبت سفارش"}
        </Button>
        <p className="text-center text-[11px] leading-5 text-ink-400">با ثبت سفارش، <Link href="/about" className="underline">قوانین و مقررات</Link> فروشگاه را می‌پذیرید.</p>
      </aside>
    </form>
  );
}
