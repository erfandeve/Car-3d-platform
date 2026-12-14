import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "درباره ما",
  description: "درباره‌ی لوازم یدکی مرادی (مرادی کار)؛ فروشگاه لوازم یدکی ایران‌خودرو و سایپا در مشهد با ضمانت اصالت کالا و ارسال به سراسر ایران.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <Container className="max-w-4xl">
      <Breadcrumbs items={[{ name: "درباره ما" }]} />
      <article className="rounded-[var(--radius-card)] bg-white p-6 leading-8 text-ink-700 sm:p-10">
        <h1 className="mb-4 text-3xl font-black text-ink-900">درباره‌ی لوازم یدکی مرادی (مرادی کار)</h1>
        <p>
          لوازم یدکی مرادی که مشتریان آن را با نام «مرادی کار» هم می‌شناسند، فروشگاه تخصصی لوازم یدکی خودروهای ایران‌خودرو و سایپا در
          مشهد است. اصل ما ساده است: قطعه‌ای را بفروشیم که خودمان روی ماشین خودمان می‌بندیم؛ اصل، سالم و با قیمت منصفانه.
        </p>
        <p className="mt-3">
          در فروشگاه اینترنتی مرادی کار می‌توانید قطعات پژو ۲۰۶، پژو ۴۰۵، پارس، سمند، دنا، پراید، سایپا ۱۱۱ و تیبا را بر اساس خودروی خود
          پیدا کنید، آنلاین سفارش دهید و در مشهد همان روز و در سایر شهرها با پست یا تیپاکس تحویل بگیرید.
        </p>
        <ul className="my-8 grid gap-3 sm:grid-cols-3">
          {[["ضمانت", "اصالت همه‌ی کالاها"], ["مشهد", "ارسال همان روز"], ["۷ روز", "مهلت بازگشت کالا"]].map(([n, l]) => (
            <li key={l} className="rounded-2xl bg-ink-50 p-5 text-center">
              <p className="text-3xl font-black text-brand-600">{n}</p>
              <p className="text-sm text-ink-500">{l}</p>
            </li>
          ))}
        </ul>
        <h2 className="mb-2 text-xl font-extrabold text-ink-900">قوانین و ضمانت</h2>
        <ul className="list-disc space-y-1 ps-6">
          <li>همه‌ی کالاها با ضمانت اصالت و فاکتور رسمی عرضه می‌شوند.</li>
          <li>تا ۷ روز پس از تحویل، کالای نصب‌نشده با بسته‌بندی سالم قابل بازگشت است.</li>
          <li>اطلاعات شخصی کاربران فقط برای پردازش سفارش استفاده می‌شود و در اختیار شخص ثالث قرار نمی‌گیرد.</li>
        </ul>
      </article>
    </Container>
  );
}
