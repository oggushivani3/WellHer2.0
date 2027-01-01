import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { FemtechLifeStagesPreview } from "./FemtechLifeStagesWorkspace";
import { FemtechQuickCards } from "./FemtechQuickCards";

export function FemtechOverview() {
  return (
    <div className="space-y-6 pb-8 sm:space-y-7">
      {/* 1. Hero Banner — exact warm blush-ivory tone + full uncropped 3D uterus */}
      <section
        aria-labelledby="femtech-hero-title"
        className="relative overflow-hidden rounded-[2rem] border border-[#EBDAD8] bg-gradient-to-r from-[#F9ECEA] via-[#F6E6E7] to-[#F2DCE1] shadow-[0_14px_34px_-22px_rgba(61,24,51,0.16)]"
      >
        <div className="grid grid-cols-1 items-center lg:grid-cols-12">
          {/* Left Editorial Column — wide enough for single-line "Know. Track. Thrive." */}
          <div className="relative z-10 space-y-3.5 px-6 py-7 sm:px-9 sm:py-8 lg:col-span-6 lg:pr-0 xl:px-11">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#EDD8DA] bg-[#FFFDFC]/92 px-3.5 py-1.5 text-xs font-semibold text-[#5C2C49] shadow-xs">
              <Heart
                className="h-3.5 w-3.5 fill-[#E5A7B6]/55 text-[#A14B6D]"
                aria-hidden="true"
              />
              FemTech for You
            </span>

            <h1
              id="femtech-hero-title"
              className="font-display text-3xl font-semibold leading-[1.08] tracking-tight text-[#3D1833] sm:text-4xl lg:whitespace-nowrap xl:text-[3.1rem]"
            >
              Know. Track. Thrive.
            </h1>

            <p className="max-w-md text-sm leading-relaxed text-[#5C4450] sm:text-[15px]">
              Understand your body, embrace every phase, and take charge of
              your women&apos;s health.
            </p>

            <div className="pt-1">
              <Link
                href="/femtech/hormones"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#4A1D3D] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_10px_22px_-12px_rgba(61,24,51,0.5)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#36132C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D3D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5E4E5]"
              >
                Explore Your Health
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Full Uncropped 3D Uterus & Both Ovaries */}
          <div className="relative flex w-full items-end justify-end overflow-hidden lg:col-span-6 lg:self-stretch">
            <div className="relative aspect-[685/232] w-full">
              <Image
                src="/femtech/dashboard/hero-uterus-clean.jpg"
                alt="Realistic 3D illustration of the uterus, both fallopian tubes, and both ovaries on a soft blush background"
                fill
                unoptimized
                priority
                sizes="(max-width: 1024px) 100vw, 660px"
                className="object-contain object-right-bottom"
              />
              {/* Whisper-soft left blend so zero seam appears without cropping the left ovary */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#F6E6E7] to-transparent"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Four Quick-Access Summary Cards (Real user data when logged in, exact reference look) */}
      <FemtechQuickCards />

      {/* 3. Full-Width Extended Second Banner — clean serene woman (no food, leaves, or glass) */}
      <section
        aria-labelledby="femtech-patterns-title"
        className="relative w-full overflow-hidden rounded-[1.8rem] border border-[#EDE0DE] bg-gradient-to-r from-[#F9EEEC] via-[#F9EEEC] to-[#F3D6DB] shadow-[0_12px_28px_-20px_rgba(61,24,51,0.15)] lg:min-h-[340px]"
      >
        {/* Full uncropped woman portrait balanced toward the middle with seamless fade mask on both sides */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden justify-end lg:flex lg:pr-10 xl:pr-16"
        >
          <div
            className="relative aspect-[16/9] h-full shrink-0"
            style={{
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, black 30%, black 94%, transparent 100%)",
              maskImage:
                "linear-gradient(to right, transparent 0%, black 30%, black 94%, transparent 100%)",
            }}
          >
            <Image
              src="/femtech/dashboard/serene-woman-clean.jpg"
              alt=""
              fill
              unoptimized
              sizes="680px"
              className="object-contain object-center"
            />
          </div>
        </div>

        <div className="relative z-10 grid w-full grid-cols-1 items-center lg:min-h-[340px] lg:grid-cols-12">
          <div className="space-y-4 px-6 py-8 sm:px-9 sm:py-9 lg:col-span-6 lg:px-11">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7D5668]">
              <span className="h-px w-6 bg-[#B28799]" aria-hidden="true" />
              A deeper view of FemTech
            </p>

            <h2
              id="femtech-patterns-title"
              className="font-display text-3xl font-semibold leading-[1.12] tracking-tight text-[#3D1833] sm:text-4xl"
            >
              Understand the patterns behind your health.
            </h2>

            <p className="max-w-lg text-sm leading-relaxed text-[#5E4752] sm:text-[15px]">
              Track your cycles, learn about hormonal changes, and get
              personalised insights for better well-being.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/femtech/insights"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#4A1D3D] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_10px_20px_-12px_rgba(61,24,51,0.48)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#36132C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D3D]"
              >
                Explore Insights
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/femtech/hormones"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#DFC6CB] bg-[#FFFDFC]/90 px-5 py-2.5 text-sm font-semibold text-[#4A1D3D] transition-colors hover:bg-[#F7E5E7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D3D]"
              >
                Explore Hormones
              </Link>
            </div>
          </div>

          {/* Mobile & Tablet portrait image stacked neatly below copy */}
          <div className="relative aspect-[16/9] w-full overflow-hidden lg:hidden">
            <Image
              src="/femtech/dashboard/serene-woman-clean.jpg"
              alt="Serene illustrated woman with flowing dark hair in a soft pink top on a clean warm blush background"
              fill
              unoptimized
              sizes="100vw"
              className="object-cover object-right"
            />
          </div>
        </div>
      </section>

      {/* 4. Explore the Journey, Your Way — Existing 7 Real Life Stages */}
      <FemtechLifeStagesPreview />

      {/* 5. Medical Responsibility Note */}
      <p className="rounded-2xl border border-[#EDE0DE] bg-[#F5ECEA] px-5 py-3.5 text-xs leading-relaxed text-[#6E5960]">
        <strong className="text-[#3D1833]">Remember:</strong> FemTech offers
        general education and personal tracking tools. It does not measure
        hormone levels, diagnose conditions, or replace advice from a qualified
        healthcare professional.
      </p>
    </div>
  );
}
