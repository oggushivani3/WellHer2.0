import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md";
}

export function BrandLogo({ href = "/", size = "md" }: BrandLogoProps) {
  const iconBox = size === "sm" ? "h-8 w-8 rounded-xl" : "h-10 w-10 rounded-2xl";
  const textSize = size === "sm" ? "text-lg" : "text-xl";

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-sage/40 rounded-xl"
      aria-label="WellHer Home"
    >
      <span
        className={`${iconBox} bg-gradient-to-br from-sage-soft via-cream to-blush-soft border border-line flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className={size === "sm" ? "h-5 w-5" : "h-6 w-6"}
        >
          {/* Left sage leaf */}
          <path
            d="M16 25C10.5 23.2 7 18.2 7 12.2C11.8 12.6 15.2 15.8 16 20.6V25Z"
            fill="#4F7A5E"
            fillOpacity="0.88"
          />
          {/* Right peach leaf */}
          <path
            d="M16 25C21.5 23.2 25 18.2 25 12.2C20.2 12.6 16.8 15.8 16 20.6V25Z"
            fill="#C07852"
            fillOpacity="0.82"
          />
          {/* Center blush bloom */}
          <path
            d="M16 6C19 9.5 19.8 14.3 16 19.4C12.2 14.3 13 9.5 16 6Z"
            fill="#B86578"
            fillOpacity="0.92"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`${textSize} font-display font-semibold tracking-tight text-ink`}
        >
          Well<span className="text-blush-dark">Her</span>
        </span>
        {size === "md" && (
          <span className="text-[10px] font-medium tracking-[0.12em] uppercase text-ink-soft mt-0.5">
            Health &amp; Wellness
          </span>
        )}
      </span>
    </Link>
  );
}
