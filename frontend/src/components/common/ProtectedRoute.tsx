import Link from "next/link";
import type { ReactNode } from "react";
import { Lock } from "lucide-react";

interface ProtectedRouteProps {
  children: ReactNode;
  /** Phase 5 will pass the real server-side Auth.js session check here. */
  isAuthenticated?: boolean;
  redirectLabel?: string;
}

/**
 * Shared route protection wrapper.
 * In Phase 5, protected pages and layouts will verify the real Auth.js session
 * on the server and redirect unauthenticated visitors to `/login`.
 */
export function ProtectedRoute({
  children,
  isAuthenticated = false,
  redirectLabel = "Please log in to view this private page.",
}: ProtectedRouteProps) {
  if (!isAuthenticated) {
    return (
      <section className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="bg-surface border border-line rounded-3xl p-8 shadow-soft space-y-5">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-blush-soft border border-blush-border flex items-center justify-center">
            <Lock className="h-5 w-5 text-blush-dark" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-semibold text-ink">
              Sign in required
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              {redirectLabel}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
            <Link
              href="/login"
              className="px-6 py-2.5 rounded-full text-sm font-semibold bg-sage text-white hover:bg-sage-dark transition-colors"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="px-6 py-2.5 rounded-full text-sm font-medium border border-line-strong bg-cream text-ink hover:bg-cream-soft transition-colors"
            >
              Create account
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return <>{children}</>;
}
