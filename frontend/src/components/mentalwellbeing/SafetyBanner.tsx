import Link from "next/link";
import { ShieldAlert, ArrowRight } from "lucide-react";
import { WELLBEING_DISCLAIMER } from "@/lib/mentalwellbeing/safety";

interface SafetyBannerProps {
  message?: string;
  compact?: boolean;
  showResourceLink?: boolean;
}

export function SafetyBanner({
  message = WELLBEING_DISCLAIMER,
  compact = false,
  showResourceLink = true,
}: SafetyBannerProps) {
  return (
    <div
      role="note"
      aria-label="Wellness safety information"
      className={`rounded-2xl border border-[#ECD6E1] bg-[#FFF8FB] text-[#5F4566] flex flex-col sm:flex-row sm:items-center gap-3 ${
        compact ? "px-4 py-3 text-xs" : "px-5 py-4 text-sm"
      }`}
    >
      <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
        <span className="h-8 w-8 shrink-0 rounded-xl bg-[#F8E4EE] border border-[#ECCBD9] text-[#A24E73] flex items-center justify-center">
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
        </span>
        <p className="leading-relaxed">{message}</p>
      </div>

      {showResourceLink && (
        <Link
          href="/mentalwellbeing/resources"
          className="inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center rounded-full border border-[#DFC7DA] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#6B3B78] hover:bg-[#F7EFFA] transition-colors whitespace-nowrap"
        >
          Support &amp; Resources
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
