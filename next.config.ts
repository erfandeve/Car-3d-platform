import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
/** HTTPS-Header nur, wenn die Seite wirklich unter https läuft (z. B. nicht während des Betriebs per IP) */
const https = !isDev && (process.env.NEXT_PUBLIC_SITE_URL ?? "https://").startsWith("https://");

/**
 * Content-Security-Policy.
 * صفحات فروشگاه به‌صورت استاتیک (PPR) پیش‌رندر می‌شوند، پس از nonce استفاده نمی‌کنیم
 * (nonce کل سایت را داینامیک می‌کند). همه‌ی منابع self-hosted هستند و هیچ منبع خارجی مجاز نیست.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  // blob: für eingebettete Texturen der GLB-Modelle (GLTFLoader lädt sie per fetch)
  `connect-src 'self' blob:${isDev ? " ws: wss:" : ""}`,
  "worker-src 'self' blob:",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(https ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(!https
    ? []
    : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  reactStrictMode: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "@react-three/drei"],
    // Produktfotos im Admin-Formular (max. 8 Bilder à 8 MB werden serverseitig geprüft)
    serverActions: { bodySizeLimit: "40mb" },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
    ];
  },
};

export default nextConfig;
