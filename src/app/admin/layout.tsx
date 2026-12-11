import type { Metadata } from "next";
import Link from "next/link";
import { Boxes, LayoutDashboard, Mail, ReceiptText, Users } from "lucide-react";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: { default: "پنل مدیریت", template: "%s | پنل مدیریت" }, robots: { index: false, follow: false } };

const LINKS = [
  { href: "/admin", label: "پیشخوان", icon: LayoutDashboard },
  { href: "/admin/orders", label: "سفارش‌ها", icon: ReceiptText },
  { href: "/admin/products", label: "کالاها", icon: Boxes },
  { href: "/admin/users", label: "کاربران", icon: Users },
  { href: "/admin/messages", label: "پیام‌ها", icon: Mail },
];

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Container className="grid gap-6 py-8 lg:grid-cols-[220px_1fr]">
      <nav aria-label="پنل مدیریت" className="h-fit rounded-[var(--radius-card)] bg-ink-900 p-3 text-white">
        <p className="px-3 pb-3 pt-1 text-xs font-bold text-white/50">پنل مدیریت فروشگاه</p>
        <ul className="space-y-1">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white">
                <Icon className="size-4.5" aria-hidden /> {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0">{children}</div>
    </Container>
  );
}
