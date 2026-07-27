"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  LayoutDashboard,
  FileText,
  ArrowLeftRight,
  Calculator,
  Settings,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { LocaleToggle } from "./locale-toggle";
import { ThemeToggle } from "./theme-toggle";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, key: "overview" as const },
  { href: "/dashboard/invoices", icon: FileText, key: "invoices" as const },
  {
    href: "/dashboard/transactions",
    icon: ArrowLeftRight,
    key: "transactions" as const,
  },
  { href: "/dashboard/tax", icon: Calculator, key: "tax" as const },
  { href: "/dashboard/settings", icon: Settings, key: "settings" as const },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const t = useTranslations("nav");

  return (
    <nav className="flex flex-col gap-1">
      {navItems.map(({ href, icon: Icon, key }) => (
        <Link
          key={href}
          href={href}
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
            pathname === href || pathname.startsWith(`${href}/`)
              ? "bg-primary/10 text-primary font-medium"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Icon className="size-4" />
          {t(key)}
        </Link>
      ))}
    </nav>
  );
}

export function DashboardSidebar() {
  const t = useTranslations("common");

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r bg-card md:flex md:flex-col">
        <div className="flex h-14 items-center border-b px-4">
          <Link href="/dashboard" className="font-display text-lg font-semibold">
            {t("appName")}
          </Link>
        </div>
        <div className="flex flex-1 flex-col gap-4 p-4">
          <NavLinks />
        </div>
        <div className="flex items-center gap-2 border-t p-4">
          <LocaleToggle />
          <ThemeToggle />
        </div>
      </aside>

      <header className="flex h-14 items-center justify-between border-b px-4 md:hidden">
        <Link href="/dashboard" className="font-display font-semibold">
          {t("appName")}
        </Link>
        <div className="flex items-center gap-2">
          <LocaleToggle />
          <ThemeToggle />
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon">
                <Menu className="size-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-4">
              <NavLinks />
            </SheetContent>
          </Sheet>
        </div>
      </header>
    </>
  );
}
