import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md";
}

export function BrandLogo({ href = "/", size = "md" }: BrandLogoProps) {
  const iconBox = size === "sm" ? "h-9 w-9 rounded-2xl" : "h-11 w-11 rounded-2xl";
  const textSize = size === "sm" ? "text-lg" : "text-xl";

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-berry/40 rounded-2xl"
      aria-label="WellHer Home"
    >
      <span
        className={`${iconBox} bg-gradient-to-br from-berry-soft via-surface to-lavender-soft border border-berry-border flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3`}
      >
        {/* Lotus bloom matching the sample reference emblem */}
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className={size === "sm" ? "h-5 w-5" : "h-6 w-6"}
        >
          <path
            d="M18 28C11 26.8 6.5 21.6 6.2 15C11.4 15.8 15.8 19.3 18 24.5V28Z"
            fill="#F4BDD5"
            stroke="#C45C92"
            strokeWidth="1.2"
          />
          <path
            d="M18 28C25 26.8 29.5 21.6 29.8 15C24.6 15.8 20.2 19.3 18 24.5V28Z"
            fill="#F4BDD5"
            stroke="#C45C92"
            strokeWidth="1.2"
          />
          <path
            d="M18 26.5C12.8 24 10 18 11.4 10.6C15.2 12.8 17.6 17.2 18 22.8V26.5Z"
            fill="#E7A1C4"
            stroke="#A24174"
            strokeWidth="1.2"
          />
          <path
            d="M18 26.5C23.2 24 26 18 24.6 10.6C20.8 12.8 18.4 17.2 18 22.8V26.5Z"
            fill="#E7A1C4"
            stroke="#A24174"
            strokeWidth="1.2"
          />
          <path
            d="M18 6C21.2 10.4 22 16 18 23.2C14 16 14.8 10.4 18 6Z"
            fill="#C45C92"
            stroke="#32123B"
            strokeWidth="0.9"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`${textSize} font-display font-bold tracking-tight text-ink`}
        >
          Well<span className="text-berry">Her</span>
        </span>
        {size === "md" && (
          <span className="hidden sm:block text-[10px] font-medium tracking-[0.06em] text-ink-muted mt-0.5 whitespace-nowrap">
            Healthy You, Happier You
          </span>
        )}
      </span>
    </Link>
  );
}
