import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { buttonClass } from "@/components/ui/Button";
import { PartArt } from "@/components/product/PartArt";

export default function NotFound() {
  return (
    <Container className="flex flex-col items-center py-20 text-center">
      <span className="size-40 -rotate-12 opacity-80"><PartArt art="spark-plug" title="" /></span>
      <p className="mt-4 text-6xl font-black text-ink-200">۴۰۴</p>
      <h1 className="mt-2 text-2xl font-black">این قطعه پیدا نشد!</h1>
      <p className="mt-2 max-w-md text-sm leading-7 text-ink-500">صفحه‌ای که دنبالش هستید جابه‌جا شده یا وجود ندارد.</p>
      <div className="mt-6 flex gap-2">
        <Link href="/" className={buttonClass("primary", "lg")}>صفحه‌ی اصلی</Link>
        <Link href="/products" className={buttonClass("outline", "lg")}>همه‌ی محصولات</Link>
      </div>
    </Container>
  );
}
