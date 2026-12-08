import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { WishlistView } from "@/components/account/WishlistView";

export const metadata: Metadata = { title: "علاقه‌مندی‌ها", robots: { index: false } };

export default function WishlistPage() {
  return (
    <Container>
      <Breadcrumbs items={[{ name: "علاقه‌مندی‌ها" }]} />
      <h1 className="mb-6 text-2xl font-black">علاقه‌مندی‌ها</h1>
      <WishlistView />
    </Container>
  );
}
