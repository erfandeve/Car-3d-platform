import type { Metadata } from "next";
import { Clock, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ContactForm } from "@/components/account/ContactForm";
import { SITE } from "@/lib/utils";

export const metadata: Metadata = {
  title: "تماس با ما",
  description: "ارتباط با کارشناسان فنی لوازم یدکی مرادی برای استعلام قطعه، پیگیری سفارش و گارانتی.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <Container>
      <Breadcrumbs items={[{ name: "تماس با ما" }]} />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <section className="rounded-[var(--radius-card)] bg-white p-6 sm:p-8">
          <h1 className="mb-1 text-2xl font-black">با ما در تماس باشید</h1>
          <p className="mb-6 text-sm text-ink-500">کد فنی یا مدل خودرو را بنویسید تا کارشناسان قطعه‌ی درست را پیدا کنند.</p>
          <ContactForm />
        </section>
        <aside className="h-fit space-y-4 rounded-[var(--radius-card)] bg-ink-900 p-6 text-white/80">
          {SITE.address && (
          <p className="flex items-start gap-3"><MapPin className="mt-1 size-5 shrink-0 text-brand-400" aria-hidden />{SITE.address}</p>
          )}
          {SITE.phoneRaw && (
          <p className="flex items-center gap-3"><Phone className="size-5 text-brand-400" aria-hidden /><a href={`tel:${SITE.phoneRaw}`} className="font-bold text-white">{SITE.phone}</a></p>
          )}
          <p className="flex items-center gap-3"><Clock className="size-5 text-brand-400" aria-hidden />شنبه تا پنجشنبه، ۹ تا ۱۹</p>
        </aside>
      </div>
    </Container>
  );
}
