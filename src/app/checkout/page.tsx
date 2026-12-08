import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

export const metadata: Metadata = { title: "تسویه‌حساب", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <Container className="py-6">
      <h1 className="mb-6 text-2xl font-black">ثبت سفارش</h1>
      <CheckoutForm />
    </Container>
  );
}
