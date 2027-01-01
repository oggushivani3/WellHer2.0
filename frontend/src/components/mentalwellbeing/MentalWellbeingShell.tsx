"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  BarChart3,
  BookHeart,
  BookOpen,
  Brain,
  Flower2,
  LayoutGrid,
  Menu,
  MessageSquareHeart,
  Moon,
  SmilePlus,
  Sparkles,
  Wind,
  X,
} from "lucide-react";

interface MentalWellbeingShellProps {
  children: ReactNode;
  userName?: string;
  userEmail?: string;
}

const SIDEBAR_ITEMS = [
  { href: "/mentalwellbeing", label: "Overview", icon: LayoutGrid, exact: true },
  {
    href: "/mentalwellbeing/check-in",
    label: "HERMind Check-In",
    icon: SmilePlus,
    exact: false,
  },
  {
    href: "/mentalwellbeing/practices",
    label: "Mindful Moments",
    icon: Flower2,
    exact: false,
  },
  {
    href: "/mentalwellbeing/life-stage",
    label: "Life-Stage Guide",
    icon: Brain,
    exact: false,
  },
  {
    href: "/mentalwellbeing/sleep",
    label: "Sleep Tracker",
    icon: Moon,
    exact: false,
  },
  {
    href: "/mentalwellbeing/stress",
    label: "Stress Monitor",
    icon: Wind,
    exact: false,
  },
  {
    href: "/mentalwellbeing/insights",
    label: "Wellness Insights",
    icon: BarChart3,
    exact: false,
  },
  {
    href: "/mentalwellbeing/journal",
    label: "Private Journal",
    icon: BookHeart,
    exact: false,
  },
  {
    href: "/mentalwellbeing/assistant",
    label: "AI Assistant",
    icon: MessageSquareHeart,
    exact: false,
  },
  {
    href: "/mentalwellbeing/resources",
    label: "Resources & Safety",
    icon: BookOpen,
    exact: false,
  },
] as const;

export function MentalWellbeingShell({
  children,
}: MentalWellbeingShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const renderSidebarNav = (onNavigate?: () => void) => (
    <nav aria-label="HERMind navigation" className="space-y-1">
      {SIDEBAR_ITEMS.map((item) => {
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
                ? "bg-[#FCEAF3] border border-[#F0C8DC] text-[#A24174] shadow-xs"
                : "border border-transparent text-[#5A3F61] hover:bg-[#FDF4F8] hover:text-[#3E2245]"
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 ${
                isActive ? "text-[#C45C92]" : "text-[#8B638F]"
              }`}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="mental-wellbeing-shell min-h-[calc(100vh-4rem)] w-full bg-gradient-to-br from-[#FDF0F6] via-[#FFF9F7] to-[#F5EEFA]">
      <div className="mx-auto max-w-[1440px] flex flex-col lg:flex-row gap-5 xl:gap-6 lg:px-6 lg:py-6">
        {/* Desktop Left Sidebar — Mental Wellbeing features only */}
        <aside className="hidden lg:block lg:w-56 xl:w-64 shrink-0">
          <div className="sticky top-24 rounded-3xl border border-[#F0D8E4] bg-white p-4 shadow-[0_6px_24px_-12px_rgba(130,48,98,0.14)] space-y-4">
            <div className="px-3 pb-3 border-b border-[#F3E2EC]">
              <p className="text-sm font-semibold text-[#A24174]">
                HERMind
              </p>
              <p className="text-xs text-[#8B6D8E] mt-0.5">
                Gentle emotional &amp; mind care
              </p>
            </div>

            {renderSidebarNav()}

            <div className="rounded-2xl border border-[#EFD6E3] bg-gradient-to-br from-[#FBE8F1] to-[#F4EAF9] p-3.5 text-center space-y-1">
              <span className="mx-auto h-7 w-7 rounded-full bg-white/85 border border-[#EBD2E0] flex items-center justify-center text-[#C46690]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <p className="text-xs font-semibold text-[#4B2A52]">
                Your Mind, Our Priority
              </p>
              <p className="text-[11px] text-[#7A5E81] leading-relaxed">
                Private, gentle tracking built for your own pace.
              </p>
            </div>
          </div>
        </aside>

        {/* Main Workspace Area */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top Bar */}
          <header className="sticky top-16 z-30 border-b border-[#F0D8E4] bg-[#FFF8FB]/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="lg:hidden px-1">
                <p className="text-sm font-semibold text-[#A24174]">HERMind</p>
                <p className="text-[11px] text-[#8B6D8E]">
                  Gentle emotional &amp; mind care
                </p>
              </div>
              {/* Mobile menu button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-label="Toggle HERMind menu"
                aria-expanded={mobileMenuOpen}
                className="lg:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#EBD4E1] bg-white text-[#4B2A52] hover:bg-[#FCECF3] transition-colors cursor-pointer"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>

            </div>

            {/* Mobile drawer navigation */}
            {mobileMenuOpen && (
              <div className="lg:hidden mt-3 pt-3 border-t border-[#F0D8E4]">
                {renderSidebarNav(() => setMobileMenuOpen(false))}
              </div>
            )}
          </header>

          {/* Main page content */}
          <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
