"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useState } from "react";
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

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    await signOut({ callbackUrl: "/" });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-cream/85 backdrop-blur-lg border-b border-line shadow-[0_2px_20px_-10px_rgba(130,48,98,0.12)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-17 flex items-center justify-between gap-4 py-2">
        <BrandLogo />

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 rounded-full bg-surface/80 border border-line p-1 shadow-xs"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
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
        <div className="hidden md:flex items-center gap-2.5 min-w-[175px] justify-end">
          {isLoading ? (
            <div
              aria-hidden="true"
              className="h-9 w-28 rounded-full bg-berry-soft animate-pulse"
            />
          ) : user ? (
            <>
              <Link
                href="/complete-profile"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium text-ink bg-surface border border-line-strong hover:bg-berry-soft transition-colors"
              >
                <User className="h-4 w-4 text-berry" />
                <span className="max-w-[110px] truncate">
                  {user.name || "Profile"}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium text-berry-dark hover:bg-berry-soft transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-full text-sm font-medium text-ink hover:bg-berry-soft/80 transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-berry to-berry-dark hover:opacity-95 shadow-card transition-all duration-200 hover:-translate-y-0.5"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-full border border-line-strong bg-surface text-ink hover:bg-berry-soft transition-colors"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-line bg-cream px-4 pt-3 pb-5 space-y-1.5 shadow-soft animate-fade-up">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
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
              <>
                <Link
                  href="/complete-profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium bg-surface border border-line-strong text-ink"
                >
                  <User className="h-4 w-4 text-berry" />
                  Profile ({user.name || "Account"})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium bg-berry-soft text-berry-dark"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="text-center px-4 py-2.5 rounded-full text-sm font-medium border border-line-strong bg-surface text-ink"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="text-center px-4 py-2.5 rounded-full text-sm font-semibold bg-gradient-to-r from-berry to-berry-dark text-white"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
