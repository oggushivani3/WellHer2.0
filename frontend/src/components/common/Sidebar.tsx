"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export interface SidebarItem {
  href: string;
  label: string;
  icon?: ReactNode;
}

interface SidebarProps {
  title: string;
  subtitle?: string;
  items: SidebarItem[];
  accent?: "sage" | "blush" | "peach";
}

const ACCENT_STYLES: Record<
  NonNullable<SidebarProps["accent"]>,
  { activeBg: string; activeText: string; badge: string }
> = {
  sage: {
    activeBg: "bg-sage-soft border-sage-border",
    activeText: "text-sage-dark",
    badge: "text-sage-dark",
  },
  blush: {
    activeBg: "bg-blush-soft border-blush-border",
    activeText: "text-blush-dark",
    badge: "text-blush-dark",
  },
  peach: {
    activeBg: "bg-peach-soft border-peach-border",
    activeText: "text-peach-dark",
    badge: "text-peach-dark",
  },
};

export function Sidebar({
  title,
  subtitle,
  items,
  accent = "sage",
}: SidebarProps) {
  const pathname = usePathname();
  const styles = ACCENT_STYLES[accent];

  return (
    <aside
      aria-label={`${title} navigation`}
      className="w-full lg:w-64 shrink-0"
    >
      <div className="bg-surface border border-line rounded-3xl p-4 shadow-card lg:sticky lg:top-24">
        <div className="px-3 pb-3 mb-2 border-b border-line">
          <p className={`text-sm font-semibold ${styles.badge}`}>{title}</p>
          {subtitle && (
            <p className="text-xs text-ink-soft mt-0.5">{subtitle}</p>
          )}
        </div>

        <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {items.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/nutritech" &&
                item.href !== "/dashboard" &&
                pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-sm font-medium whitespace-nowrap border transition-colors ${
                  active
                    ? `${styles.activeBg} ${styles.activeText}`
                    : "border-transparent text-ink-muted hover:text-ink hover:bg-cream-soft/80"
                }`}
              >
                {item.icon && <span className="shrink-0">{item.icon}</span>}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
