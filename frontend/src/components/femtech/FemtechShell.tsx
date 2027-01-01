"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  BookHeart,
  BookOpen,
  CalendarDays,
  FileText,
  Flower2,
  Heart,
  LayoutDashboard,
  LineChart,
  Menu,
  ShieldQuestion,
  Stethoscope,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/femtech", label: "Overview", icon: LayoutDashboard },
  { href: "/femtech/calendar", label: "Cycle Calendar", icon: CalendarDays },
  { href: "/femtech/symptoms", label: "Symptom Journal", icon: BookHeart },
  {
    href: "/femtech/hormones",
    label: "Cycle & Hormone Explorer",
    icon: BookOpen,
  },
  { href: "/femtech/insights", label: "Monthly Insights", icon: LineChart },
  {
    href: "/femtech/life-stages",
    label: "Life Stages",
    icon: Flower2,
  },
  {
    href: "/femtech/myths",
    label: "Myth vs Fact",
    icon: ShieldQuestion,
  },
  {
    href: "/femtech/reports",
    label: "My Health Reports",
    icon: FileText,
  },
  {
    href: "/femtech/doctors",
    label: "Find a Doctor",
    icon: Stethoscope,
  },
] as const;

function isNavItemActive(href: string, pathname: string) {
  const route = href.split("#")[0];

  if (route === "/femtech") {
    return pathname === route;
  }

  return pathname === route || pathname.startsWith(`${route}/`);
}

interface FemtechShellProps {
  children: ReactNode;
}

export function FemtechShell({ children }: FemtechShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
        mobileMenuButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [mobileMenuOpen]);

  const renderNavigation = (onNavigate?: () => void) => (
    <nav aria-label="FemTech navigation" className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isNavItemActive(item.href, pathname);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`group flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-sm transition-all duration-200 ${
              active
                ? "border-[#EED2D7] bg-[#F7E0E4] font-semibold text-[#4A1D3D] shadow-xs"
                : "border-transparent font-medium text-[#5C4450] hover:border-[#EFE0DD] hover:bg-[#FAF0EE] hover:text-[#3D1833]"
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 transition-colors ${
                active
                  ? "text-[#8F3F5E]"
                  : "text-[#7A616A] group-hover:text-[#8F3F5E]"
              }`}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1">{item.label}</span>
            {active && (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8F3F5E]"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-x-clip bg-[#FAF4F2] text-[#3D1833]">
      {/* Subtle smooth blush-plum bottom-left curve (no flowers or leaves) */}
      <svg
        viewBox="0 0 240 120"
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-0 z-0 h-28 w-56 opacity-90"
        fill="none"
      >
        <path
          d="M0 32C42 40 76 68 118 86C156 102 194 108 240 112V120H0V32Z"
          fill="#E5C0CB"
          fillOpacity="0.65"
        />
        <path
          d="M0 64C46 72 86 92 142 108C170 116 196 119 224 120H0V64Z"
          fill="#8E4E6E"
          fillOpacity="0.72"
        />
      </svg>

      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-col gap-5 px-4 py-4 sm:px-6 sm:py-6 lg:grid lg:grid-cols-[232px_minmax(0,1fr)] xl:grid-cols-[264px_minmax(0,1fr)] lg:items-start lg:gap-5 xl:gap-8 lg:px-6 xl:px-8">
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-3xl border border-[#EDE0DE] bg-[#FFFDFC]/96 p-4 shadow-[0_12px_30px_-20px_rgba(61,24,51,0.12)]">
              <div className="mb-3 flex items-center gap-3 border-b border-[#F1E4E2] px-2 pb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#EED2D7] bg-[#F7E0E4] text-[#8F3F5E]">
                  <Flower2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-base font-semibold text-[#3D1833]">
                    FemTech
                  </p>
                  <p className="text-[11px] font-medium text-[#7A616A]">
                    Cycle &amp; reproductive care
                  </p>
                </div>
              </div>
              {renderNavigation()}
            </div>

            {/* Soft Blush Sidebar Note Card matching Reference */}
            <div className="rounded-3xl border border-[#EFDADF] bg-gradient-to-br from-[#FBF0F2] to-[#F7E5E8] p-5 shadow-[0_10px_26px_-18px_rgba(61,24,51,0.12)]">
              <div className="space-y-2 text-center">
                <div className="flex items-center justify-center gap-1.5 text-[#8F3F5E]">
                  <Heart className="h-4 w-4" aria-hidden="true" />
                  <p className="text-xs font-semibold text-[#3D1833]">
                    Your health journey matters
                  </p>
                </div>
                <p className="text-[11px] leading-relaxed text-[#725B63]">
                  WellHer · FemTech
                </p>
                <Link
                  href="/femtech/hormones"
                  className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-[#4A1D3D] transition-colors hover:text-[#8F3F5E]"
                >
                  Begin exploring
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-16 z-30 mb-5 rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2]/95 px-4 py-3 shadow-xs backdrop-blur lg:hidden">
            <div className="flex items-center justify-between gap-3">
              <Link
                href="/femtech"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-w-0 items-center gap-2.5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#EED2D7] bg-[#F7E0E4] text-[#8F3F5E]">
                  <Flower2 className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-display text-sm font-semibold text-[#3D1833]">
                    FemTech
                  </span>
                  <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-[#7A616A]">
                    WellHer
                  </span>
                </span>
              </Link>
              <button
                ref={mobileMenuButtonRef}
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-label={
                  mobileMenuOpen ? "Close FemTech menu" : "Open FemTech menu"
                }
                aria-expanded={mobileMenuOpen}
                aria-controls="femtech-mobile-navigation"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#EDE0DE] bg-[#FFFDFC] text-[#3D1833] transition-colors hover:bg-[#F7E0E4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D3D]"
              >
                {mobileMenuOpen ? (
                  <X className="h-4.5 w-4.5" aria-hidden="true" />
                ) : (
                  <Menu className="h-4.5 w-4.5" aria-hidden="true" />
                )}
              </button>
            </div>
            {mobileMenuOpen && (
              <div
                id="femtech-mobile-navigation"
                className="mt-3 border-t border-[#EDE0DE] pt-3"
              >
                {renderNavigation(() => setMobileMenuOpen(false))}
              </div>
            )}
          </header>

          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
