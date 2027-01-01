"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  BookOpen,
  CalendarHeart,
  Camera,
  LayoutGrid,
  Menu,
  Recycle,
  SearchCheck,
  Smile,
  Sparkles,
  Utensils,
  UtensilsCrossed,
  X,
} from "lucide-react";

export const NUTRITECH_SIDEBAR_ITEMS = [
  { href: "/nutritech", label: "Overview", icon: LayoutGrid, exact: true },
  { href: "/nutritech/diary", label: "Food Diary", icon: BookOpen, exact: false },
  {
    href: "/nutritech/meal-planner",
    label: "Meal Planner",
    icon: UtensilsCrossed,
    exact: false,
  },
  {
    href: "/nutritech/life-stage",
    label: "Life-Stage Care",
    icon: CalendarHeart,
    exact: false,
  },
  {
    href: "/nutritech/tracker",
    label: "Nutrition Tracker",
    icon: Activity,
    exact: false,
  },
  {
    href: "/nutriher/indian-food-intelligence",
    label: "Indian Food Intel",
    icon: Utensils,
    exact: false,
  },
  {
    href: "/nutriher/nutrient-gap-detective",
    label: "Nutrient Gap Detective",
    icon: SearchCheck,
    exact: false,
  },
  {
    href: "/nutriher/ai-food-scanner",
    label: "AI Food Scanner",
    icon: Camera,
    exact: false,
  },
  {
    href: "/nutriher/nutrition-mood-connection",
    label: "Nutrition & Mood",
    icon: Smile,
    exact: false,
  },
  {
    href: "/nutriher/food-waste-reduction",
    label: "Waste Reduction AI",
    icon: Recycle,
    exact: false,
  },
  {
    href: "/nutriher/knowledge-hub",
    label: "Knowledge Hub",
    icon: BookOpen,
    exact: false,
  },
] as const;

export const NUTRIHER_FEATURES = NUTRITECH_SIDEBAR_ITEMS.filter((item) =>
  item.href.startsWith("/nutriher/")
);

export function NutritionUnifiedSidebar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  const renderNav = (onNavigate?: () => void) => (
    <nav aria-label="NutriHer navigation" className="space-y-1">
      {NUTRITECH_SIDEBAR_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all ${
              isActive
                ? "bg-sage-soft border border-sage-border text-sage-dark shadow-xs"
                : "border border-transparent text-[#5A3F61] hover:bg-sage-soft/40 hover:text-ink"
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 ${
                isActive ? "text-sage-dark" : "text-[#6d8f82]"
              }`}
              aria-hidden="true"
            />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile collapsible menu bar */}
      <div className="lg:hidden w-full rounded-3xl border border-sage-border/80 bg-white p-3 shadow-card">
        <div className="flex items-center justify-between gap-2">
          <div className="px-1">
            <p className="text-sm font-semibold text-sage-dark">NutriHer</p>
            <p className="text-[11px] text-ink-soft">
              Gentle daily nutrition care
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label="Toggle NutriHer menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-sage-border bg-sage-soft/60 text-sage-dark cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
        {mobileMenuOpen && (
          <div className="mt-3 pt-3 border-t border-line">
            {renderNav(() => setMobileMenuOpen(false))}
          </div>
        )}
      </div>

      {/* Desktop Left Sidebar — matching Mental Wellbeing style */}
      <aside
        aria-label="NutriHer navigation"
        className="hidden lg:block lg:w-56 xl:w-64 shrink-0"
      >
        <div className="sticky top-24 rounded-3xl border border-sage-border/80 bg-white p-4 shadow-[0_6px_24px_-12px_rgba(52,125,105,0.16)] space-y-4">
          <div className="px-3 pb-3 border-b border-line">
            <p className="text-sm font-semibold text-sage-dark">NutriHer</p>
            <p className="text-xs text-ink-soft mt-0.5">
              Gentle daily nutrition care
            </p>
          </div>

          {renderNav()}

          <div className="rounded-2xl border border-sage-border bg-gradient-to-br from-[#e7f9ef] to-[#f4eefb] p-3.5 text-center space-y-1">
            <span className="mx-auto h-7 w-7 rounded-full bg-white/90 border border-sage-border flex items-center justify-center text-sage-dark">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <p className="text-xs font-semibold text-ink">
              Your Health, Our Priority
            </p>
            <p className="text-[11px] text-ink-muted leading-relaxed">
              Private, gentle nutrition built for your own pace.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
