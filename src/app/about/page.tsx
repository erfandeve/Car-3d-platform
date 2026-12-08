import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { faNum } from "@/lib/utils";

export const metadata: Metadata = {
  title: "درباره ما",
  description: "لوازم یدکی مرادی؛ بیش از سه دهه تجربه در تأمین قطعات اصلی خودرو در بازار تهران.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <Container className="max-w-4xl">
      <Breadcrumbs items={[{ name: "درباره ما" }]} />
      <article className="rounded-[var(--radius-card)] bg-white p-6 leading-8 text-ink-700 sm:p-10">
        <h1 className="mb-4 text-3xl font-black text-ink-900">درباره‌ی لوازم یدکی مرادی</h1>
        <p>
          فروشگاه مرادی در سال ۱۳۶۸ با یک مغازه‌ی کوچک در بازار لوازم یدکی چراغ برق تهران شروع به کار کرد. اصل ما از روز اول ساده
          بود: قطعه‌ای را بفروشیم که خودمان روی ماشین خودمان می‌بندیم. امروز همین اصل را به فروشگاه اینترنتی آورده‌ایم.
        </p>
        <ul className="my-8 grid gap-3 sm:grid-cols-3">
          {[["۳۵+", "سال تجربه"], [faNum(12000) + "+", "مشتری راضی"], ["۲۰۰+", "برند معتبر"]].map(([n, l]) => (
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
