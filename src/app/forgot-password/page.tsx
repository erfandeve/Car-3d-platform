import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { OtpLogin } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "بازیابی رمز عبور", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="بازیابی رمز عبور"
      subtitle="با کد یک‌بارمصرف وارد شوید و از بخش حساب کاربری رمز جدید تعیین کنید."
      footer={<Link href="/login" className="font-bold text-brand-600">بازگشت به ورود</Link>}
    >
      <OtpLogin next="/account?tab=security" />
    </AuthShell>
  );
}
