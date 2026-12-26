import Link from "next/link";
import type { Metadata } from "next";
import { LifeStageCards } from "@/components/mentalwellbeing/life-stage/LifeStageCards";
import { SafetyBanner } from "@/components/mentalwellbeing/SafetyBanner";

export const metadata: Metadata = {
  title: "Life-Stage Mental Wellbeing Guide",
  description:
    "Explore how your brain, emotional wellbeing, and nutrition needs evolve across Adolescence, Young Adulthood, Pregnancy & Postpartum, Midlife, and Menopause & Older Adulthood.",
};

export default function LifeStageGuidePage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Link
          href="/mentalwellbeing"
          className="rounded-full border border-[#E6D0DF] bg-white px-4 py-1.5 text-xs font-semibold text-[#5A3463] hover:bg-[#FCEFF5] transition-colors"
        >
          Back to Hub
        </Link>
      </div>

      <LifeStageCards />

      <SafetyBanner compact />
    </div>
  );
}
