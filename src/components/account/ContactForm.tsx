"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import type { z } from "zod";
import { contactSchema, type ContactInput } from "@/lib/validation";
import { postJson } from "@/lib/client/api";
import { Field, inputClass } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string>();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ContactInput, unknown, z.output<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: { subject: "inquiry" },
  });

  if (sent) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 py-10 text-center">
        <CheckCircle2 className="size-12 text-success" aria-hidden />
        <p className="font-bold">پیام شما ثبت شد</p>
        <p className="text-sm text-ink-500">کارشناسان ما در ساعات کاری با شما تماس می‌گیرند.</p>
      </div>
    );
  }

  return (
    <form noValidate className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit(async (d) => {
      setError(undefined);
      const r = await postJson("/api/contact", d);
      if (r.ok) setSent(true);
      else setError(r.message);
    })}>
      <Field label="نام" htmlFor="c-name" error={errors.name?.message}>
        <input id="c-name" autoComplete="name" maxLength={60} className={inputClass} aria-invalid={!!errors.name} {...register("name")} />
      </Field>
      <Field label="شماره موبایل" htmlFor="c-phone" error={errors.phone?.message}>
        <input id="c-phone" type="tel" inputMode="tel" maxLength={13} className={inputClass} aria-invalid={!!errors.phone} {...register("phone")} />
      </Field>
      <Field label="موضوع" htmlFor="c-subject" className="sm:col-span-2">
        <select id="c-subject" className={inputClass} {...register("subject")}>
          <option value="inquiry">استعلام قطعه</option>
          <option value="order">پیگیری سفارش</option>
          <option value="warranty">گارانتی و بازگشت</option>
          <option value="other">سایر</option>
        </select>
      </Field>
      <Field label="پیام" htmlFor="c-msg" error={errors.message?.message} className="sm:col-span-2">
        <textarea id="c-msg" rows={5} maxLength={1000} className={cn(inputClass, "h-auto py-3")} aria-invalid={!!errors.message} {...register("message")} />
      </Field>
      {/* honeypot: برای کاربر دیده نمی‌شود */}
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-px opacity-0" {...register("website")} />
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-danger sm:col-span-2">{error}</p>}
      <Button type="submit" size="lg" className="sm:col-span-2" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="size-5 animate-spin" aria-hidden />} ارسال پیام
      </Button>
    </form>
  );
}
