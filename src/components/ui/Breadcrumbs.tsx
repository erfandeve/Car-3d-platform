import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { SITE } from "@/lib/utils";

export type Crumb = { name: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ name: "خانه", href: "/" }, ...items];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      ...(c.href ? { item: `${SITE.url}${c.href}` } : {}),
    })),
  };
  return (
    <nav aria-label="مسیر صفحه" className="py-4 text-sm text-ink-500">
      <ol className="flex flex-wrap items-center gap-1">
        {all.map((c, i) => (
          <li key={i} className="flex items-center gap-1">
            {c.href && i < all.length - 1 ? (
              <Link href={c.href} className="hover:text-ink-900">
                {c.name}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink-800">
                {c.name}
              </span>
            )}
            {i < all.length - 1 && <ChevronLeft className="size-3.5 text-ink-300" aria-hidden />}
          </li>
        ))}
      </ol>
      <JsonLd data={jsonLd} />
    </nav>
  );
}

/** JSON-LD امن: escape کاراکتر < برای جلوگیری از شکستن تگ script */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
