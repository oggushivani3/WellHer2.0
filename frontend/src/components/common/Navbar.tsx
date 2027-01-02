"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Menu, X, User, LogOut, Search, Bell } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { REMINDER_SUGGESTIONS } from "@/lib/mentalwellbeing/constants";
import {
  POPULAR_SEARCH_KEYWORDS,
  searchWellHer,
  type SearchModule,
} from "@/lib/search-index";

const MODULE_BADGE_STYLES: Record<SearchModule, string> = {
  NutriTech: "bg-sage-soft text-sage-dark border-sage-border",
  FemTech: "bg-blush-soft text-blush-dark border-blush-border",
  "Mental Wellbeing": "bg-peach-soft text-peach-dark border-peach-border",
};

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/nutritech", label: "NutriTech" },
  { href: "/femtech", label: "FemTech" },
  { href: "/mentalwellbeing", label: "Mental Wellbeing" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [compactSearchOpen, setCompactSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [visibleReminders, setVisibleReminders] =
    useState(REMINDER_SUGGESTIONS);
  const searchRef = useRef<HTMLDivElement>(null);
  const compactSearchRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const searchResults = useMemo(
    () => searchWellHer(globalSearch, 7),
    [globalSearch]
  );

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setSearchOpen(false);
      }
      if (
        compactSearchRef.current &&
        !compactSearchRef.current.contains(event.target as Node)
      ) {
        setCompactSearchOpen(false);
      }
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const user = session?.user;

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    setNotificationsOpen(false);
    await signOut({ callbackUrl: "/" });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-cream/90 backdrop-blur-lg border-b border-line shadow-[0_2px_20px_-10px_rgba(130,48,98,0.12)]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-6 xl:px-8 min-h-[64px] sm:min-h-[68px] flex items-center justify-between gap-2.5 xl:gap-4 py-2">
        <div className="shrink-0">
          <BrandLogo />
        </div>

        {/* Desktop navigation (shown from lg/1024px+ so laptops never collapse) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-0.5 xl:gap-1 rounded-full bg-surface/85 border border-line p-1 shadow-xs shrink-0"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-2.5 xl:px-4 py-2 rounded-full text-[13px] xl:text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  active
                    ? "bg-gradient-to-r from-berry to-berry-dark text-white shadow-sm"
                    : "text-ink-muted hover:text-ink hover:bg-berry-soft/70"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Full search input from 1200px+ (generous width, never truncates placeholder) */}
        <div
          ref={searchRef}
          className="relative hidden min-[1200px]:block flex-1 min-w-[205px] max-w-[280px] 2xl:max-w-[320px]"
        >
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B7EA0]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={globalSearch}
            onFocus={() => setSearchOpen(true)}
            onChange={(event) => {
              setGlobalSearch(event.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search wellness..."
            aria-label="Search WellHer wellness"
            className="w-full rounded-full border border-[#EBD5E2] bg-white py-2 pl-9 pr-3 text-[13px] xl:text-sm text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#CC88B0] focus:outline-none focus:ring-2 focus:ring-[#EBC8DA]/60 transition"
          />
          {searchOpen && (
            <div className="absolute left-0 right-0 mt-2 w-[360px] max-w-[calc(100vw-2rem)] rounded-2xl border border-[#ECD6E2] bg-white p-2.5 shadow-[0_18px_36px_-16px_rgba(75,42,82,0.22)] z-50 max-h-96 overflow-y-auto space-y-1.5">
              {!globalSearch.trim() && (
                <div className="px-2 pt-1 pb-2 border-b border-[#F3E2EC] space-y-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8B6D8E]">
                    Popular topics
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {POPULAR_SEARCH_KEYWORDS.map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => setGlobalSearch(kw)}
                        className="rounded-full bg-[#FDF4F8] border border-[#EBD5E2] px-2.5 py-0.5 text-[11px] font-medium text-[#56345F] hover:bg-sage-soft hover:border-sage-border hover:text-sage-dark transition-colors cursor-pointer"
                      >
                        {kw}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {searchResults.length === 0 ? (
                <p className="px-3 py-4 text-xs text-center text-[#7E6684]">
                  No matching topics found. Try Iron, Protein, Periods, Stress,
                  Yoga, or Pregnancy.
                </p>
              ) : (
                searchResults.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => {
                      setGlobalSearch("");
                      setSearchOpen(false);
                    }}
                    className="block rounded-xl px-3 py-2.5 hover:bg-[#FCEFF5] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-[#3E2245] truncate">
                        {item.title}
                      </p>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-semibold whitespace-nowrap ${MODULE_BADGE_STYLES[item.module]}`}
                      >
                        {item.module}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#796080] line-clamp-2">
                      {item.summary}
                    </p>
                  </Link>
                ))
              )}
            </div>
          )}
        </div>

        {/* Desktop auth actions */}
        <div className="hidden lg:flex items-center gap-2 shrink-0 justify-end">
          {/* Compact search trigger on 1024px–1199px laptops */}
          <div ref={compactSearchRef} className="relative min-[1200px]:hidden">
            <button
              type="button"
              onClick={() => setCompactSearchOpen((open) => !open)}
              aria-label="Search WellHer wellness"
              aria-expanded={compactSearchOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface text-ink-muted hover:bg-berry-soft transition-colors cursor-pointer"
            >
              <Search className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
            {compactSearchOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#ECD6E2] bg-white p-3 shadow-[0_18px_36px_-16px_rgba(75,42,82,0.22)] z-50 space-y-2">
                <input
                  type="search"
                  autoFocus
                  value={globalSearch}
                  onChange={(event) => setGlobalSearch(event.target.value)}
                  placeholder="Search WellHer wellness..."
                  aria-label="Search WellHer wellness"
                  className="w-full rounded-full border border-[#EBD5E2] bg-cream/50 py-2 px-4 text-sm text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#CC88B0] focus:outline-none"
                />
                <div className="max-h-64 overflow-y-auto">
                  {searchResults.length === 0 ? (
                    <p className="px-3 py-3 text-xs text-center text-[#7E6684]">
                      No matching topics found. Try Iron, Protein, Periods,
                      Stress, Yoga, or Pregnancy.
                    </p>
                  ) : (
                    searchResults.map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => {
                          setGlobalSearch("");
                          setCompactSearchOpen(false);
                        }}
                        className="block rounded-xl px-3 py-2 hover:bg-[#FCEFF5] transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium text-[#3E2245] truncate">
                            {item.title}
                          </p>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-semibold whitespace-nowrap ${MODULE_BADGE_STYLES[item.module]}`}
                          >
                            {item.module}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#796080] line-clamp-2">
                          {item.summary}
                        </p>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          {status === "authenticated" && user && (
            <div ref={notificationsRef} className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((open) => !open)}
                aria-label="View wellness notifications"
                aria-expanded={notificationsOpen}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface text-ink-muted hover:bg-berry-soft transition-colors cursor-pointer"
              >
                <Bell className="h-4.5 w-4.5" aria-hidden="true" />
                {visibleReminders.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#D96D9A] px-1 text-[10px] font-semibold text-white">
                    {visibleReminders.length}
                  </span>
                )}
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-line-strong bg-white p-3 shadow-[0_18px_36px_-16px_rgba(75,42,82,0.22)] z-50 space-y-2">
                  <div className="flex items-center justify-between px-1 pb-1.5 border-b border-[#F3E2EC]">
                    <p className="text-xs font-semibold text-ink">Gentle Reminders</p>
                    {visibleReminders.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => setVisibleReminders([])}
                        aria-label="Clear all notifications"
                        className="inline-flex items-center gap-1 text-[11px] text-ink-muted hover:text-berry-dark"
                      >
                        Clear all <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    ) : (
                      <span className="text-[11px] text-ink-muted">Suggested</span>
                    )}
                  </div>
                  {visibleReminders.length === 0 ? (
                    <p className="px-2 py-3 text-xs text-ink-muted">
                      No reminders to show.
                    </p>
                  ) : (
                    visibleReminders.map((reminder) => (
                      <div
                        key={reminder.id}
                        className="flex items-start gap-1 rounded-xl hover:bg-berry-soft transition-colors"
                      >
                        <Link
                          href={reminder.href}
                          onClick={() => setNotificationsOpen(false)}
                          className="min-w-0 flex-1 rounded-xl px-2.5 py-2"
                        >
                          <p className="text-xs font-semibold text-ink">{reminder.title}</p>
                          <p className="text-[11px] text-ink-muted">{reminder.cadence}</p>
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setVisibleReminders((current) =>
                              current.filter((item) => item.id !== reminder.id)
                            )
                          }
                          aria-label={`Dismiss ${reminder.title}`}
                          className="mr-1 mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-white hover:text-berry-dark"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
          {user ? (
            <>
              <Link
                href="/complete-profile"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap text-ink bg-surface border border-line-strong hover:bg-berry-soft transition-colors"
              >
                <User className="h-4 w-4 text-berry shrink-0" />
                <span className="max-w-[96px] xl:max-w-[155px] truncate">
                  {user.name || "Profile"}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap text-berry-dark hover:bg-berry-soft transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap text-ink hover:bg-berry-soft/80 transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap text-white bg-gradient-to-r from-berry to-berry-dark hover:opacity-95 shadow-card transition-all duration-200 hover:-translate-y-0.5"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        {/* Tablet & Mobile menu toggle (single Sign up lives cleanly inside the drawer) */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            className="inline-flex items-center justify-center h-11 w-11 rounded-full border border-line-strong bg-surface text-ink hover:bg-berry-soft transition-colors cursor-pointer"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-line bg-cream/98 backdrop-blur-lg px-4 sm:px-6 pt-3 pb-5 max-h-[calc(100dvh-68px)] overflow-y-auto shadow-soft animate-fade-up"
        >
          <div className="mx-auto max-w-2xl space-y-1.5">
            <div className="relative mb-3">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B7EA0]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={globalSearch}
                onChange={(event) => setGlobalSearch(event.target.value)}
                placeholder="Search WellHer wellness..."
                aria-label="Search WellHer wellness"
                className="w-full rounded-full border border-[#EBD5E2] bg-white py-2.5 pl-10 pr-4 text-sm text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#CC88B0] focus:outline-none focus:ring-2 focus:ring-[#EBC8DA]/60"
              />
              {globalSearch.trim() && (
                <div className="mt-2 rounded-2xl border border-[#ECD6E2] bg-white p-2">
                  {searchResults.length === 0 ? (
                    <p className="px-3 py-3 text-xs text-center text-[#7E6684]">
                      No matching topics found. Try Iron, Protein, Periods,
                      Stress, Yoga, or Pregnancy.
                    </p>
                  ) : (
                    searchResults.slice(0, 6).map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => {
                          setGlobalSearch("");
                          setMobileOpen(false);
                        }}
                        className="block rounded-xl px-3 py-2.5 hover:bg-[#FCEFF5]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium text-[#3E2245] truncate">
                            {item.title}
                          </p>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-semibold whitespace-nowrap ${MODULE_BADGE_STYLES[item.module]}`}
                          >
                            {item.module}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#796080] line-clamp-2">
                          {item.summary}
                        </p>
                      </Link>
                    ))
                  )}
                </div>
              )}
            </div>
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center min-h-[44px] px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
                    active
                      ? "bg-gradient-to-r from-berry to-berry-dark text-white"
                      : "text-ink-muted hover:bg-berry-soft/80 hover:text-ink"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="pt-3 mt-2 border-t border-line flex flex-col gap-2">
              {user ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Link
                    href="/complete-profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full text-sm font-medium bg-surface border border-line-strong text-ink"
                  >
                    <User className="h-4 w-4 text-berry" />
                    <span className="truncate">
                      Profile ({user.name || "Account"})
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full text-sm font-medium bg-berry-soft text-berry-dark cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-full text-sm font-medium border border-line-strong bg-surface text-ink"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-full text-sm font-semibold bg-gradient-to-r from-berry to-berry-dark text-white"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
