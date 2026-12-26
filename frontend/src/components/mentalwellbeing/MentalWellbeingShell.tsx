"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Bell,
  BookOpen,
  Brain,
  CalendarClock,
  ChevronDown,
  HeartPulse,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  Salad,
  Search,
  Sparkles,
  User,
  X,
} from "lucide-react";
import {
  MENTAL_WELLBEING_SEARCH_ITEMS,
  REMINDER_SUGGESTIONS,
} from "@/lib/mentalwellbeing/constants";

interface MentalWellbeingShellProps {
  children: ReactNode;
  userName?: string;
  userEmail?: string;
}

const SIDEBAR_ITEMS = [
  { href: "/", label: "Home", icon: Home, exact: true },
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid, exact: false },
  { href: "/nutritech", label: "Nutrition", icon: Salad, exact: false },
  { href: "/femtech", label: "FemTech", icon: HeartPulse, exact: false },
  {
    href: "/mentalwellbeing",
    label: "Mental Wellbeing",
    icon: Brain,
    exact: true,
    accent: true,
  },
  {
    href: "/mentalwellbeing/life-stage",
    label: "Life-Stage Guide",
    icon: Sparkles,
    exact: false,
  },
  {
    href: "#reminders",
    label: "My Reminders",
    icon: CalendarClock,
    exact: false,
    isRemindersTrigger: true,
  },
  { href: "/complete-profile", label: "Profile", icon: User, exact: false },
] as const;

export function MentalWellbeingShell({
  children,
  userName,
  userEmail,
}: MentalWellbeingShellProps) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const searchWrapRef = useRef<HTMLDivElement>(null);
  const remindersRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const displayName =
    userName?.trim() || session?.user?.name?.trim() || "Member";
  const displayEmail = userEmail?.trim() || session?.user?.email?.trim() || "";
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return MENTAL_WELLBEING_SEARCH_ITEMS.slice(0, 5);
    return MENTAL_WELLBEING_SEARCH_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (searchWrapRef.current && !searchWrapRef.current.contains(target)) {
        setSearchOpen(false);
      }
      if (remindersRef.current && !remindersRef.current.contains(target)) {
        setRemindersOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setRemindersOpen(false);
        setProfileMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSignOut = async () => {
    setProfileMenuOpen(false);
    await signOut({ callbackUrl: "/" });
  };

  const renderSidebarNav = (onNavigate?: () => void) => (
    <nav aria-label="WellHer module navigation" className="space-y-1.5">
      {SIDEBAR_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = item.exact
          ? pathname === item.href
          : item.href !== "#reminders" &&
            (pathname === item.href || pathname.startsWith(`${item.href}/`));

        if ("isRemindersTrigger" in item && item.isRemindersTrigger) {
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setRemindersOpen((open) => !open);
                onNavigate?.();
              }}
              className="w-full flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium text-[#5A3F61] hover:bg-[#FBEAF2] hover:text-[#3E2245] transition-colors cursor-pointer text-left"
            >
              <Icon className="h-4.5 w-4.5 shrink-0 text-[#8B638F]" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium transition-all ${
              isActive
                ? "bg-gradient-to-r from-[#EA9BC0] to-[#DE85AE] text-white shadow-[0_8px_18px_-10px_rgba(196,95,143,0.65)]"
                : "text-[#5A3F61] hover:bg-[#FBEAF2] hover:text-[#3E2245]"
            }`}
          >
            <Icon
              className={`h-4.5 w-4.5 shrink-0 ${
                isActive ? "text-white" : "text-[#8B638F]"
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
    <div className="min-h-[calc(100vh-4rem)] w-full bg-gradient-to-br from-[#FDF0F6] via-[#FFF9F7] to-[#F5EEFA]">
      <div className="mx-auto max-w-[1440px] flex flex-col lg:flex-row">
        {/* Desktop Left Sidebar */}
        <aside className="hidden lg:flex lg:w-[250px] shrink-0 flex-col justify-between border-r border-[#F0D8E4] bg-[#FEF4F8]/95 px-4 py-6 min-h-[calc(100vh-4rem)]">
          <div className="space-y-7">
            {/* WellHer lotus logo */}
            <Link
              href="/mentalwellbeing"
              className="flex flex-col items-center text-center gap-1.5 rounded-2xl px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C985AC]"
            >
              <span className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#FCE4EF] via-white to-[#EFE3F7] border border-[#ECCBD9] flex items-center justify-center shadow-sm">
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  aria-hidden="true"
                  className="h-10 w-10"
                >
                  {/* Outer blush petals */}
                  <path
                    d="M24 34C15.5 32.5 9.5 26 9 18C15.5 18.5 20.5 23 24 30.5V34Z"
                    fill="#E998BE"
                    fillOpacity="0.88"
                  />
                  <path
                    d="M24 34C32.5 32.5 38.5 26 39 18C32.5 18.5 27.5 23 24 30.5V34Z"
                    fill="#C998D8"
                    fillOpacity="0.88"
                  />
                  {/* Inner soft petals */}
                  <path
                    d="M24 33C18.5 29.5 15.5 23 17 15C21 17.5 23.2 22.5 24 29.5V33Z"
                    fill="#F4B7D2"
                  />
                  <path
                    d="M24 33C29.5 29.5 32.5 23 31 15C27 17.5 24.8 22.5 24 29.5V33Z"
                    fill="#DFBBE9"
                  />
                  {/* Center lotus bloom */}
                  <path
                    d="M24 9C27.8 14.5 28.5 22 24 31C19.5 22 20.2 14.5 24 9Z"
                    fill="#C76797"
                  />
                  {/* Subtle sage base accent */}
                  <path
                    d="M17 36.5C19.5 35 21.8 34.5 24 34.5C26.2 34.5 28.5 35 31 36.5"
                    stroke="#7D9B83"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="font-display text-xl font-semibold tracking-tight text-[#3E2245]">
                Well<span className="text-[#B85A84]">Her</span>
              </span>
              <span className="text-[11px] font-medium text-[#8B6D8E]">
                Mental Wellbeing
              </span>
            </Link>

            {renderSidebarNav()}
          </div>

          {/* Subtle bottom wellness card */}
          <div className="mt-8 space-y-3">
            <div className="rounded-3xl border border-[#EFD6E3] bg-gradient-to-br from-[#FBE8F1] to-[#F4EAF9] p-4 text-center space-y-1.5">
              <span className="mx-auto h-8 w-8 rounded-full bg-white/80 border border-[#EBD2E0] flex items-center justify-center text-[#C46690]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-xs font-semibold text-[#4B2A52]">
                Your Mind, Our Priority
              </p>
              <p className="text-[11px] text-[#7A5E81] leading-relaxed">
                Private, gentle tracking built for your own pace.
              </p>
            </div>

            <Link
              href="/mentalwellbeing/resources"
              className="flex items-center justify-center gap-2 rounded-2xl border border-[#EBD6E3] bg-white/80 px-3 py-2.5 text-xs font-medium text-[#6B4573] hover:bg-white transition-colors"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Safety &amp; Resources
            </Link>
          </div>
        </aside>

        {/* Main Workspace Area */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top Bar */}
          <header className="sticky top-16 z-30 border-b border-[#F0D8E4] bg-[#FFF8FB]/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5">
            <div className="flex items-center justify-between gap-3">
              {/* Mobile menu button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-label="Toggle Mental Wellbeing menu"
                aria-expanded={mobileMenuOpen}
                className="lg:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#EBD4E1] bg-white text-[#4B2A52] hover:bg-[#FCECF3] transition-colors cursor-pointer"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>

              {/* Search field */}
              <div ref={searchWrapRef} className="relative flex-1 max-w-md">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B7EA0]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Search for mental wellness tips, yoga, sleep..."
                  aria-label="Search mental wellness information"
                  className="w-full rounded-full border border-[#EBD5E2] bg-white py-2 pl-10 pr-4 text-sm text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#CC88B0] focus:outline-none focus:ring-2 focus:ring-[#EBC8DA]/60 transition"
                />

                {searchOpen && (
                  <div
                    role="listbox"
                    aria-label="Mental wellness search results"
                    className="absolute left-0 right-0 mt-2 rounded-2xl border border-[#ECD6E2] bg-white p-2 shadow-[0_18px_36px_-16px_rgba(75,42,82,0.22)] z-40 max-h-80 overflow-y-auto"
                  >
                    {searchResults.length === 0 ? (
                      <p className="px-3 py-4 text-xs text-center text-[#7E6684]">
                        No matching Mental Wellbeing topics found.
                      </p>
                    ) : (
                      searchResults.map((item) => (
                        <Link
                          key={item.id}
                          href={item.href}
                          onClick={() => {
                            setSearchOpen(false);
                            setSearchQuery("");
                          }}
                          className="block rounded-xl px-3 py-2.5 hover:bg-[#FCEFF5] transition-colors"
                        >
                          <p className="text-sm font-medium text-[#3E2245]">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#796080] mt-0.5">
                            {item.summary}
                          </p>
                        </Link>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Right controls: reminders bell + profile dropdown */}
              <div className="flex items-center gap-2.5 shrink-0">
                <div ref={remindersRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setRemindersOpen((open) => !open);
                      setProfileMenuOpen(false);
                    }}
                    aria-label="View wellness reminders"
                    aria-expanded={remindersOpen}
                    className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EBD5E2] bg-white text-[#5A3463] hover:bg-[#FCEEF4] transition-colors cursor-pointer"
                  >
                    <Bell className="h-4.5 w-4.5" aria-hidden="true" />
                    <span
                      aria-hidden="true"
                      className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#D96D9A] px-1 text-[10px] font-semibold text-white"
                    >
                      {REMINDER_SUGGESTIONS.length}
                    </span>
                  </button>

                  {remindersOpen && (
                    <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#ECD6E2] bg-white p-3 shadow-[0_18px_36px_-16px_rgba(75,42,82,0.22)] z-40 space-y-2">
                      <div className="flex items-center justify-between px-1 pb-1.5 border-b border-[#F3E2EC]">
                        <p className="text-xs font-semibold text-[#3E2245]">
                          Gentle Reminders
                        </p>
                        <span className="text-[11px] text-[#8A6D90]">
                          Suggested
                        </span>
                      </div>
                      {REMINDER_SUGGESTIONS.map((reminder) => (
                        <Link
                          key={reminder.id}
                          href={reminder.href}
                          onClick={() => setRemindersOpen(false)}
                          className="block rounded-xl px-2.5 py-2 hover:bg-[#FCEFF5] transition-colors"
                        >
                          <p className="text-xs font-semibold text-[#3E2245]">
                            {reminder.title}
                          </p>
                          <p className="text-[11px] text-[#7E6484]">
                            {reminder.cadence}
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div ref={profileRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen((open) => !open);
                      setRemindersOpen(false);
                    }}
                    aria-expanded={profileMenuOpen}
                    aria-label="Open profile menu"
                    className="inline-flex items-center gap-2 rounded-full border border-[#EBD5E2] bg-white py-1 pl-1 pr-3 hover:bg-[#FCEEF4] transition-colors cursor-pointer"
                  >
                    <span className="h-8 w-8 rounded-full bg-gradient-to-br from-[#F4B9D2] to-[#C8A4DD] text-xs font-semibold text-white flex items-center justify-center">
                      {initials || "W"}
                    </span>
                    <span className="hidden sm:inline max-w-[110px] truncate text-sm font-medium text-[#3E2245]">
                      {displayName}
                    </span>
                    <ChevronDown
                      className="h-3.5 w-3.5 text-[#8A6D90]"
                      aria-hidden="true"
                    />
                  </button>

                  {profileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#ECD6E2] bg-white p-2 shadow-[0_18px_36px_-16px_rgba(75,42,82,0.22)] z-40">
                      <div className="px-3 py-2 border-b border-[#F3E2EC] mb-1">
                        <p className="text-sm font-semibold text-[#3E2245] truncate">
                          {displayName}
                        </p>
                        {displayEmail && (
                          <p className="text-xs text-[#8A6D90] truncate">
                            {displayEmail}
                          </p>
                        )}
                      </div>
                      <Link
                        href="/complete-profile"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#4B2A52] hover:bg-[#FCEFF5] transition-colors"
                      >
                        <User className="h-3.5 w-3.5 text-[#9A68B0]" />
                        Profile &amp; Privacy Consent
                      </Link>
                      <Link
                        href="/mentalwellbeing/resources"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#4B2A52] hover:bg-[#FCEFF5] transition-colors"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-[#9A68B0]" />
                        Resources &amp; Safety
                      </Link>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#A44267] hover:bg-[#FDEBF1] transition-colors cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Log out
                      </button>
                    </div>
                  )}
                </div>
              </div>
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
