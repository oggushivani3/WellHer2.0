"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  ArrowLeftRight,
  Baby,
  BookOpen,
  Bot,
  Camera,
  FileBarChart2,
  LayoutGrid,
  Leaf,
  Recycle,
  SearchCheck,
  Smile,
  Sparkles,
  Utensils,
  Wallet,
} from "lucide-react";

export const NUTRIHER_FEATURES = [
  { num: 1, href: "/nutriher/smart-life-stage", label: "Smart Life-Stage", icon: Sparkles },
  { num: 2, href: "/nutriher/indian-food-intelligence", label: "Indian Food Intel", icon: Utensils },
  { num: 3, href: "/nutriher/nutrient-gap-detective", label: "Nutrient Gap Detective", icon: SearchCheck },
  { num: 4, href: "/nutriher/ai-food-scanner", label: "AI Food Scanner", icon: Camera },
  { num: 5, href: "/nutriher/ai-companion", label: "AI Companion", icon: Bot },
  { num: 6, href: "/nutriher/budget-meal-planner", label: "Budget Meal Planner", icon: Wallet },
  { num: 7, href: "/nutriher/motherhood-journey", label: "Motherhood Journey", icon: Baby },
  { num: 8, href: "/nutriher/nutrition-mood-connection", label: "Nutrition & Mood", icon: Smile },
  { num: 9, href: "/nutriher/smart-substitution", label: "Smart Substitution", icon: ArrowLeftRight },
  { num: 10, href: "/nutriher/weekly-report", label: "Weekly Report", icon: FileBarChart2 },
  { num: 11, href: "/nutriher/food-waste-reduction", label: "Waste Reduction AI", icon: Recycle },
  { num: 12, href: "/nutriher/knowledge-hub", label: "Knowledge Hub", icon: BookOpen },
];

interface NutriHerShellProps {
  children: ReactNode;
  isPreview?: boolean;
}

export function NutriHerShell({ children, isPreview = false }: NutriHerShellProps) {
  const pathname = usePathname();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
        <aside
          aria-label="NutriHer feature navigation"
          className="w-full lg:w-64 shrink-0 space-y-4"
        >
          <div className="rounded-3xl border border-[#f9a8d4]/60 bg-gradient-to-b from-white via-[#fff9f5] to-[#fce7f3]/45 p-4 shadow-card lg:sticky lg:top-24 space-y-3">
            <div className="px-2.5 pb-2.5 border-b border-[#f9d8e9] flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-2xl bg-[#d1fae5] border border-[#a7f3d0] flex items-center justify-center text-[#347d69] shadow-xs">
                <Leaf className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#56345f] leading-tight">NutriHer</p>
                <p className="text-[11px] text-[#347d69] font-medium">Botanical Bloom · 12 tools</p>
              </div>
            </div>

            <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
              <Link
                href="/nutriher"
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap border transition-colors ${
                  pathname === "/nutriher"
                    ? "bg-berry text-white border-berry"
                    : "border-transparent text-ink-muted hover:bg-berry-soft/60 hover:text-ink"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
                All 12 Features
              </Link>

              {NUTRIHER_FEATURES.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-medium whitespace-nowrap border transition-colors ${
                      active
                        ? "bg-sage-soft border-sage-border text-sage-dark font-semibold"
                        : "border-transparent text-ink-muted hover:bg-cream-soft hover:text-ink"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      {item.num}. {item.label}
                    </span>
                  </Link>
                );
              })}
            </nav>

            <div className="hidden lg:flex flex-col gap-1 pt-2 border-t border-line">
              <Link
                href="/nutritech/diary"
                className="px-3 py-1.5 rounded-xl text-[11px] font-medium text-ink-muted hover:bg-cream-soft hover:text-ink"
              >
                → Food Diary (NutriTech)
              </Link>
              <Link
                href="/nutritech/tracker"
                className="px-3 py-1.5 rounded-xl text-[11px] font-medium text-ink-muted hover:bg-cream-soft hover:text-ink"
              >
                → Daily Tracker &amp; Water
              </Link>
            </div>
          </div>
        </aside>

        <div className="flex-1 min-w-0 w-full space-y-6">
          {isPreview && (
            <div className="rounded-3xl border border-sage-border bg-sage-soft/80 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-ink">
              <p className="leading-relaxed">
                <span className="font-semibold text-sage-dark">Preview mode:</span>{" "}
                Exploring NutriHer without signing in. All API routes remain
                protected—log in to save check-ins, plans, and view live gaps.
              </p>
              <Link
                href="/login?callbackUrl=/nutriher"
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
