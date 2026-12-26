import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Brain, Sparkles } from "lucide-react";
import {
  LIFE_STAGES,
  type LifeStageSlug,
} from "@/lib/mentalwellbeing/lifeStageData";

const STAGE_IMAGES: Record<LifeStageSlug, string> = {
  adolescence: "/mentalwellbeing/lifestage-adolescence.jpg",
  "young-adulthood": "/mentalwellbeing/lifestage-young-adulthood.jpg",
  "pregnancy-postpartum": "/mentalwellbeing/mindful-yoga-preview.jpg",
  "midlife-adulthood": "/mentalwellbeing/lifestage-midlife.jpg",
  "menopause-older": "/mentalwellbeing/lifestage-menopause.jpg",
};

export function LifeStageCards() {
  return (
    <section
      aria-labelledby="mw-lifestage-heading"
      className="rounded-[2rem] border border-[#F0D6E4] bg-gradient-to-br from-[#FFF6FA] via-white to-[#F7EFFB] p-5 sm:p-7 shadow-[0_14px_34px_-20px_rgba(75,42,82,0.18)] space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#9A68B0] flex items-center gap-1.5">
            <Brain className="h-3.5 w-3.5" aria-hidden="true" />
            Life-Stage Mental Wellbeing Guide &middot; Interactive 3D Brain
          </p>
          <h2
            id="mw-lifestage-heading"
            className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2245]"
          >
            Understand Your Mind Through Every Stage of Life
          </h2>
          <p className="text-xs sm:text-sm text-[#6E5673] max-w-2xl leading-relaxed">
            Explore an interactive 360° 3D brain, stage-specific neuroscience,
            brain-supportive nutrition, and daily habits. Pregnancy &amp;
            Postpartum can be selected independently of age.
          </p>
        </div>

        <Link
          href="/mentalwellbeing/life-stage"
          className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-full border border-[#DFC7E2] bg-white px-4 py-2 text-xs font-semibold text-[#643A78] hover:bg-[#FCEFF5] transition-colors shrink-0"
        >
          Explore More
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {LIFE_STAGES.map((stage) => (
          <Link
            key={stage.slug}
            href={`/mentalwellbeing/life-stage/${stage.slug}`}
            className={`group flex flex-col items-center text-center justify-between rounded-[1.75rem] border ${stage.accentBorder} ${stage.accentBg} p-4 sm:p-5 shadow-[0_10px_24px_-18px_rgba(75,42,82,0.18)] hover:shadow-[0_18px_36px_-18px_rgba(145,84,132,0.3)] hover:-translate-y-1 transition-all duration-300`}
          >
            <div className="w-full space-y-2.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/90 border border-[#E9D4E2] px-2.5 py-0.5 text-[10px] font-semibold text-[#6D4180]">
                <Sparkles className="h-2.5 w-2.5 text-[#C26791]" />
                {stage.ageBadge}
              </span>

              <div className="relative mx-auto h-32 w-32 overflow-hidden rounded-3xl border border-white/90 bg-white shadow-sm">
                <Image
                  src={STAGE_IMAGES[stage.slug]}
                  alt={stage.cardTitle}
                  fill
                  sizes="128px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <h3 className="font-display text-lg font-semibold text-[#3E2245] leading-snug">
                {stage.cardTitle}
              </h3>

              <p className="text-[11px] text-[#614768] leading-relaxed">
                {stage.shortDescription}
              </p>
            </div>

            <span className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] px-3 py-2 text-[11px] font-semibold text-white shadow-sm group-hover:opacity-95 transition">
              Explore Brain &amp; Nutrition
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
