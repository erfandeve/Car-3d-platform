import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CartView } from "@/components/checkout/CartView";

export const metadata: Metadata = { title: "سبد خرید", robots: { index: false } };

export default function CartPage() {
  return (
    <Container>
      <Breadcrumbs items={[{ name: "سبد خرید" }]} />
      <h1 className="mb-6 text-2xl font-black">سبد خرید</h1>
      <CartView />
    </Container>
  );
}
