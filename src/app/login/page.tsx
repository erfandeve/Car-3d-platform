import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "ورود به حساب", robots: { index: false } };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthShell
      title="ورود به حساب کاربری"
      subtitle="برای ثبت سفارش و پیگیری خریدها وارد شوید."
      footer={<>حساب ندارید؟ <Link href="/register" className="font-bold text-brand-600">ثبت‌نام کنید</Link></>}
    >
      <Suspense fallback={<div className="h-72" />}>
        {searchParams.then((sp) => <LoginForm next={typeof sp.next === "string" ? sp.next : undefined} />)}
      </Suspense>
    </AuthShell>
  );
}
