import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "ثبت‌نام", robots: { index: false } };

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <AuthShell
      title="ساخت حساب کاربری"
      subtitle="کمتر از یک دقیقه؛ فقط نام و شماره موبایل."
      footer={<>قبلاً ثبت‌نام کرده‌اید؟ <Link href="/login" className="font-bold text-brand-600">وارد شوید</Link></>}
    >
      <Suspense fallback={<div className="h-96" />}>
        {searchParams.then((sp) => <RegisterForm next={typeof sp.next === "string" ? sp.next : undefined} />)}
      </Suspense>
    </AuthShell>
  );
}
