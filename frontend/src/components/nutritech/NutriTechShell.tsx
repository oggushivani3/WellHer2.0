"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  Activity,
  BookOpen,
  CalendarHeart,
  Camera,
  LayoutDashboard,
  LineChart,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { Sidebar, type SidebarItem } from "@/components/common/Sidebar";

const ACTIVE_NAV_ITEMS: SidebarItem[] = [
  {
    href: "/nutritech",
    label: "Overview",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    href: "/nutritech/diary",
    label: "Food Diary",
    icon: <BookOpen className="h-4 w-4" />,
  },
  {
    href: "/nutritech/tracker",
    label: "Daily Tracker",
    icon: <Activity className="h-4 w-4" />,
  },
  {
    href: "/nutritech/life-stage",
    label: "Life-Stage Care",
    icon: <CalendarHeart className="h-4 w-4" />,
  },
  {
    href: "/nutritech/meal-planner",
    label: "Meal Planner",
    icon: <UtensilsCrossed className="h-4 w-4" />,
  },
];

const UPCOMING_ITEMS = [
  { href: "/nutriher", label: "NutriHer Hub (12)", icon: Sparkles },
  { href: "/nutriher/ai-companion", label: "AI Companion", icon: Sparkles },
  { href: "/nutriher/ai-food-scanner", label: "Food Scanner", icon: Camera },
  { href: "/nutriher/weekly-report", label: "Weekly Report", icon: LineChart },
];

interface NutriTechShellProps {
  children: ReactNode;
  isPreview?: boolean;
}

export function NutriTechShell({
  children,
  isPreview = false,
}: NutriTechShellProps) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
        <div className="w-full lg:w-64 shrink-0 space-y-4">
          <Sidebar
            title="NutriTech"
            subtitle="Gentle daily nutrition care"
            items={ACTIVE_NAV_ITEMS}
            accent="sage"
          />

          <div className="hidden lg:block rounded-3xl border border-sage-border/80 bg-sage-soft/45 p-4 space-y-2.5">
            <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-sage-dark">
              NutriHer Studio
            </p>
            <ul className="space-y-1">
              {UPCOMING_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-2xl text-xs font-medium text-ink hover:bg-surface transition-colors"
                    >
                      <span className="inline-flex items-center gap-2 min-w-0 truncate">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-sage-dark" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      <span className="rounded-full bg-surface border border-sage-border px-2 py-0.5 text-[10px] font-semibold text-sage-dark shrink-0">
                        Live
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="flex-1 min-w-0 w-full space-y-6">
          {isPreview && (
            <div className="rounded-3xl border border-sage-border bg-sage-soft/80 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-ink">
              <p className="leading-relaxed">
                <span className="font-semibold text-sage-dark">Preview mode:</span>{" "}
                Browsing the NutriTech layout without login. All API routes stay
                protected—log in to save meals, water intake, or custom targets.
              </p>
              <Link
                href="/login?callbackUrl=/nutritech"
                className="inline-flex items-center justify-center min-h-[38px] rounded-full bg-sage px-4 text-xs font-semibold text-white hover:bg-sage-dark transition-colors shrink-0"
              >
                Log in to save
              </Link>
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
