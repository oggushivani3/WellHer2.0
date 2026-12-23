import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

const FOOTER_COLUMNS = [
  {
    title: "Modules",
    links: [
      { label: "NutriTech", href: "/nutritech" },
      { label: "FemTech", href: "/femtech" },
      { label: "Mental Wellbeing", href: "/mentalwellbeing" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "Home", href: "/" },
      { label: "Dashboard", href: "/dashboard" },
      { label: "Profile", href: "/complete-profile" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Create account", href: "/signup" },
      { label: "Log in", href: "/login" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-gradient-to-b from-cream-soft/75 to-berry-soft/60 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <BrandLogo size="sm" />
            <p className="text-sm text-ink-muted max-w-sm leading-relaxed">
              A gentle, personalised women&apos;s health and wellness space
              bringing nutrition guidance, reproductive health resources, and
              emotional wellbeing together under one calm roof.
            </p>
            <p className="text-xs text-ink-soft leading-relaxed max-w-md">
              Wellness information on WellHer is educational and does not
              replace professional medical advice, diagnosis, or treatment.
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-berry-dark mb-3.5">
                  {col.title}
                </h3>
                <ul className="space-y-1.5 sm:space-y-2.5">
                  {col.links.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="inline-flex items-center min-h-[32px] sm:min-h-0 text-sm text-ink-muted hover:text-berry-dark transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-line-strong/60 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-3 text-center sm:text-left text-xs text-ink-soft">
          <p>&copy; 2026 WellHer &middot; Healthy You, Happier You ♡</p>
          <p>Privacy-first &middot; Modular architecture</p>
        </div>
      </div>
    </footer>
  );
}
