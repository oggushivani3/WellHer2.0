import type { ReactNode } from "react";
import { BrandLogo } from "./BrandLogo";

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <section className="relative overflow-hidden flex-1 flex items-center justify-center px-4 py-12 sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-10 h-64 w-64 rounded-full bg-sage-soft/80 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-10 h-72 w-72 rounded-full bg-blush-soft/75 blur-3xl"
      />

      <div className="relative w-full max-w-md rounded-[1.75rem] sm:rounded-[2rem] border border-line bg-surface p-5 sm:p-8 lg:p-9 shadow-soft space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <BrandLogo size="sm" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
              {title}
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">{subtitle}</p>
          </div>
        </div>

        {children}

        {footer && (
          <div className="pt-4 border-t border-line text-center text-sm text-ink-muted">
            {footer}
          </div>
        )}
      </div>
    </section>
  );
}
