import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Providers } from "@/components/layout/Providers";
import { SITE } from "@/lib/utils";

const vazir = localFont({
  src: [
    { path: "../fonts/vazirmatn-arabic-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "../fonts/vazirmatn-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-vazir",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "لوازم یدکی مرادی (مرادی کار) | خرید لوازم یدکی در مشهد",
    template: "%s | مرادی کار",
  },
  description: SITE.description,
  applicationName: "مرادی کار",
  keywords: [
    "مرادی کار",
    "لوازم یدکی مرادی",
    "لوازم یدکی مرادی کار",
    "خرید لوازم یدکی مشهد",
    "خرید لوازم یدکی سایپا مشهد",
    "لوازم یدکی ایران خودرو مشهد",
    "لوازم یدکی مشهد",
    "لوازم یدکی پراید",
    "لوازم یدکی پژو",
    "قطعات خودرو",
  ],
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "لوازم یدکی مرادی | مرادی کار",
    title: "لوازم یدکی مرادی (مرادی کار) | خرید لوازم یدکی در مشهد",
    description: SITE.description,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  formatDetection: { telephone: false },
  other: { "geo.region": "IR-RK", "geo.placename": "مشهد" },
};

export const viewport: Viewport = {
  themeColor: "#15161a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" className={`${vazir.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-[100] rounded-lg bg-ink-900 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
        >
          پرش به محتوای اصلی
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <Providers />
      </body>
    </html>
  );
}
