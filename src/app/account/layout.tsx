import Link from "next/link";
import { Heart, LayoutDashboard, Package } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { LogoutButton } from "@/components/account/LogoutButton";

const LINKS = [
  { href: "/account", label: "پیشخوان", icon: LayoutDashboard },
  { href: "/account/orders", label: "سفارش‌های من", icon: Package },
  { href: "/wishlist", label: "علاقه‌مندی‌ها", icon: Heart },
];

export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <Container className="grid gap-6 py-8 lg:grid-cols-[240px_1fr]">
      <nav aria-label="حساب کاربری" className="h-fit rounded-[var(--radius-card)] bg-white p-3">
        <ul className="space-y-1">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50">
                <Icon className="size-4.5" aria-hidden /> {label}
              </Link>
            </li>
          ))}
          <li className="border-t border-ink-100 pt-1"><LogoutButton /></li>
        </ul>
      </nav>
      <div className="min-w-0">{children}</div>
    </Container>
  );
}
