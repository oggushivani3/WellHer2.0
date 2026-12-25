"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { Menu, X, User, LogOut } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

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

  const user = session?.user;
  const isLoading = status === "loading";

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
    await signOut({ callbackUrl: "/" });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-cream/90 backdrop-blur-lg border-b border-line shadow-[0_2px_20px_-10px_rgba(130,48,98,0.12)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 min-h-[64px] sm:min-h-[68px] flex items-center justify-between gap-3 py-2">
        <div className="shrink-0">
          <BrandLogo />
        </div>

        {/* Desktop navigation (shown from lg/1024px+ to prevent tablet wrapping) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 rounded-full bg-surface/85 border border-line p-1 shadow-xs"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 xl:px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 ${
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

        {/* Desktop auth actions */}
        <div className="hidden lg:flex items-center gap-2 shrink-0 min-w-[168px] justify-end">
          {isLoading ? (
            <div
              aria-hidden="true"
              className="h-9 w-28 rounded-full bg-berry-soft animate-pulse"
            />
          ) : user ? (
            <>
              <Link
                href="/complete-profile"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap text-ink bg-surface border border-line-strong hover:bg-berry-soft transition-colors"
              >
                <User className="h-4 w-4 text-berry shrink-0" />
                <span className="max-w-[110px] truncate">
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

        {/* Tablet & Mobile compact quick action + menu toggle */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          {!isLoading && !user && (
            <Link
              href="/signup"
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap text-white bg-gradient-to-r from-berry to-berry-dark shadow-xs"
            >
              Sign up
            </Link>
          )}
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
