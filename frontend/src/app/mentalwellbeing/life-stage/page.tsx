import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Brain, Sparkles } from "lucide-react";
import { LifeStageCards } from "@/components/mentalwellbeing/life-stage/LifeStageCards";
import { SafetyBanner } from "@/components/mentalwellbeing/SafetyBanner";

export const metadata: Metadata = {
  title: "HERMind Life-Stage Guide",
  description:
    "Explore how your brain, emotional wellbeing, and nutrition needs evolve across Adolescence, Young Adulthood, Pregnancy & Postpartum, Midlife, and Menopause & Older Adulthood.",
};

export default function LifeStageGuidePage() {
  return (
    <div className="space-y-8">
      {/* Full-Bleed Hero */}
      <section className="relative -mx-4 sm:-mx-6 lg:-mx-8 -mt-6 sm:-mt-8 overflow-hidden border-b border-[#F0D6E4] bg-gradient-to-br from-[#FCE9F3] via-[#FFF9FC] to-[#F1E6FA] px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/4 h-64 w-64 rounded-full bg-[#F7C9E0]/55 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 right-1/4 h-72 w-72 rounded-full bg-[#DFC5F4]/55 blur-3xl"
        />

        <div className="relative mx-auto max-w-5xl space-y-4">
          <Link
            href="/mentalwellbeing"
            className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/70 backdrop-blur-md px-4 py-1.5 text-xs font-semibold text-[#5A3463] hover:bg-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Mental Wellbeing Hub
          </Link>

          <div className="rounded-3xl border border-white/80 bg-white/60 backdrop-blur-xl p-6 sm:p-8 shadow-[0_20px_48px_-20px_rgba(130,48,98,0.22)] space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#ECCBD9] bg-white/90 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#7C4C6A]">
              <Brain className="h-3.5 w-3.5 text-[#C45D8B]" />
              Interactive 3D Neuroscience &amp; Nutrition
            </span>

            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#3E2245] leading-[1.1]">
              Understand Your Mind Through Every Stage of Life
            </h1>

            <p className="max-w-2xl text-sm sm:text-base text-[#614768] leading-relaxed">
              Select a stage below to explore a procedural 3D character and
              360° brain model, discover how sleep and memory work, and view
              nourishing whole foods.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-medium text-[#6C4A76]">
              <span className="inline-flex items-center gap-1 rounded-full border border-white/80 bg-white/80 px-3 py-1">
                <Sparkles className="h-3 w-3 text-[#C45D8B]" />
                5 Life Stages
              </span>
              <span className="rounded-full border border-white/80 bg-white/80 px-3 py-1">
                360° Procedural 3D Brain
              </span>
              <span className="rounded-full border border-white/80 bg-white/80 px-3 py-1">
                Sleep &amp; Brain Nutrition
              </span>
            </div>
          </div>
        </div>
      </section>

      <LifeStageCards />

      <SafetyBanner compact />
    </div>
  );
}
