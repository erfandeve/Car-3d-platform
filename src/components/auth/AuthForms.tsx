"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { loginSchema, otpRequestSchema, otpVerifySchema, registerSchema, safeNext, type LoginInput, type RegisterInput } from "@/lib/validation";
import { postJson } from "@/lib/client/api";
import { useAuth } from "@/store/misc";
import { Field, inputClass } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { cn, faNum } from "@/lib/utils";
import type { z } from "zod";

type User = { name: string; phone: string };

function useAfterLogin(next?: string) {
  const router = useRouter();
  const setUser = useAuth((s) => s.setUser);
  return (user: User) => {
    setUser(user);
    router.replace(safeNext(next));
    router.refresh();
  };
}

function ServerError({ message }: { message?: string }) {
  if (!message) return null;
  return <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-danger">{message}</p>;
}

function PasswordInput({ id, autoComplete, invalid, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input id={id} type={show ? "text" : "password"} autoComplete={autoComplete} maxLength={72} aria-invalid={invalid} className={cn(inputClass, "ltr pe-12")} {...rest} />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 end-0 grid w-12 place-items-center text-ink-400 hover:text-ink-700" aria-label={show ? "پنهان کردن رمز" : "نمایش رمز"}>
        {show ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
      </button>
    </div>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [mode, setMode] = useState<"password" | "otp">("password");
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 rounded-xl bg-ink-100 p-1" role="tablist" aria-label="روش ورود">
        {(["password", "otp"] as const).map((m) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)}
            className={cn("h-10 rounded-lg text-sm font-bold transition", mode === m ? "bg-white text-ink-900 shadow-sm" : "text-ink-500")}>
            {m === "password" ? "با رمز عبور" : "با کد یک‌بارمصرف"}
          </button>
        ))}
      </div>
      {mode === "password" ? <PasswordLogin next={next} /> : <OtpLogin next={next} />}
    </div>
  );
}

function PasswordLogin({ next }: { next?: string }) {
  const done = useAfterLogin(next);
  const [error, setError] = useState<string>();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginInput, unknown, z.output<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { remember: true },
  });
  return (
    <form noValidate className="space-y-4" onSubmit={handleSubmit(async (d) => {
      setError(undefined);
      const r = await postJson<{ user?: User }>("/api/auth/login", d);
      if (r.ok && r.data.user) done(r.data.user);
      else setError(r.message ?? "ورود ناموفق بود.");
    })}>
      <Field label="شماره موبایل" htmlFor="l-phone" error={errors.phone?.message}>
        <input id="l-phone" type="tel" inputMode="tel" autoComplete="username" maxLength={13} placeholder="09xxxxxxxxx" className={inputClass} aria-invalid={!!errors.phone} {...register("phone")} />
      </Field>
      <Field label="رمز عبور" htmlFor="l-pass" error={errors.password?.message}>
        <PasswordInput id="l-pass" autoComplete="current-password" invalid={!!errors.password} {...register("password")} />
      </Field>
      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 text-ink-600"><input type="checkbox" className="size-4 accent-brand-500" {...register("remember")} /> مرا به خاطر بسپار</label>
        <Link href="/forgot-password" className="font-bold text-brand-600">فراموشی رمز</Link>
      </div>
      <ServerError message={error} />
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="size-5 animate-spin" aria-hidden />} ورود به حساب
      </Button>
    </form>
  );
}

export function OtpLogin({ next }: { next?: string }) {
  const done = useAfterLogin(next);
  const [phone, setPhone] = useState<string | null>(null);
  const [left, setLeft] = useState(0);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  const req = useForm<z.input<typeof otpRequestSchema>, unknown, z.output<typeof otpRequestSchema>>({ resolver: zodResolver(otpRequestSchema) });
  const ver = useForm<z.input<typeof otpVerifySchema>, unknown, z.output<typeof otpVerifySchema>>({ resolver: zodResolver(otpVerifySchema) });

  const send = async (p: string) => {
    setError(undefined);
    const r = await postJson("/api/auth/otp", { action: "request", phone: p });
    if (!r.ok) return setError(r.message);
    setPhone(p);
    ver.setValue("phone", p);
    setLeft(120);
  };

  if (!phone) {
    return (
      <form noValidate className="space-y-4" onSubmit={req.handleSubmit((d) => send(d.phone))}>
        <Field label="شماره موبایل" htmlFor="o-phone" error={req.formState.errors.phone?.message}>
          <input id="o-phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={13} placeholder="09xxxxxxxxx" className={inputClass} aria-invalid={!!req.formState.errors.phone} {...req.register("phone")} />
        </Field>
        <ServerError message={error} />
        <Button type="submit" size="lg" className="w-full" disabled={req.formState.isSubmitting}>
          {req.formState.isSubmitting && <Loader2 className="size-5 animate-spin" aria-hidden />} ارسال کد تأیید
        </Button>
      </form>
    );
  }

  return (
    <form noValidate className="space-y-4" onSubmit={ver.handleSubmit(async (d) => {
      setError(undefined);
      const r = await postJson<{ user?: User }>("/api/auth/otp", { action: "verify", ...d });
      if (r.ok && r.data.user) done(r.data.user);
      else setError(r.message);
    })}>
      <p className="text-sm text-ink-600">کد ۵ رقمی ارسال‌شده به <b className="ltr inline-block">{phone}</b> را وارد کنید. <button type="button" className="font-bold text-brand-600" onClick={() => setPhone(null)}>ویرایش شماره</button></p>
      <Field label="کد تأیید" htmlFor="o-code" error={ver.formState.errors.code?.message}>
        <input id="o-code" inputMode="numeric" autoComplete="one-time-code" maxLength={5} className={cn(inputClass, "text-center text-xl tracking-[0.6em]")} aria-invalid={!!ver.formState.errors.code} {...ver.register("code")} />
      </Field>
      <ServerError message={error} />
      <Button type="submit" size="lg" className="w-full" disabled={ver.formState.isSubmitting}>
        {ver.formState.isSubmitting && <Loader2 className="size-5 animate-spin" aria-hidden />} تأیید و ورود
      </Button>
      <p className="text-center text-sm text-ink-500">
        {left > 0 ? <>ارسال دوباره تا {faNum(left)} ثانیه‌ی دیگر</> : <button type="button" className="font-bold text-brand-600" onClick={() => send(phone)}>ارسال دوباره‌ی کد</button>}
      </p>
      {process.env.NODE_ENV !== "production" && <p className="text-center text-xs text-ink-400">حالت توسعه: کد در لاگ سرور چاپ می‌شود.</p>}
    </form>
  );
}

export function RegisterForm({ next }: { next?: string }) {
  const done = useAfterLogin(next);
  const [error, setError] = useState<string>();
  const { register, handleSubmit, setError: setFieldError, formState: { errors, isSubmitting } } = useForm<RegisterInput, unknown, z.output<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
  });
  return (
    <form noValidate className="space-y-4" onSubmit={handleSubmit(async (d) => {
      setError(undefined);
      const r = await postJson<{ user?: User }>("/api/auth/register", d);
      if (r.ok && r.data.user) return done(r.data.user);
      r.data.issues?.forEach((i) => setFieldError(i.path as keyof RegisterInput, { message: i.message }));
      setError(r.message);
    })}>
      <Field label="نام و نام خانوادگی" htmlFor="r-name" error={errors.name?.message}>
        <input id="r-name" autoComplete="name" maxLength={60} className={inputClass} aria-invalid={!!errors.name} {...register("name")} />
      </Field>
      <Field label="شماره موبایل" htmlFor="r-phone" error={errors.phone?.message}>
        <input id="r-phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={13} placeholder="09xxxxxxxxx" className={inputClass} aria-invalid={!!errors.phone} {...register("phone")} />
      </Field>
      <Field label="رمز عبور" htmlFor="r-pass" error={errors.password?.message} hint="حداقل ۸ کاراکتر، شامل حرف انگلیسی و عدد">
        <PasswordInput id="r-pass" autoComplete="new-password" invalid={!!errors.password} {...register("password")} />
      </Field>
      <Field label="تکرار رمز عبور" htmlFor="r-confirm" error={errors.confirm?.message}>
        <PasswordInput id="r-confirm" autoComplete="new-password" invalid={!!errors.confirm} {...register("confirm")} />
      </Field>
      <label className="flex items-start gap-2 text-sm text-ink-600">
        <input type="checkbox" className="mt-1 size-4 accent-brand-500" {...register("terms")} />
        <span><Link href="/about" className="font-bold text-brand-600">قوانین و حریم خصوصی</Link> را خوانده‌ام و می‌پذیرم.</span>
      </label>
      {errors.terms && <p role="alert" className="text-xs font-medium text-danger">{errors.terms.message}</p>}
      <ServerError message={error} />
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="size-5 animate-spin" aria-hidden />} ساخت حساب کاربری
      </Button>
    </form>
  );
}
