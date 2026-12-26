"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  ArrowRight,
  CheckCircle2,
  Flower2,
  Hand,
  Headphones,
  Moon,
  SmilePlus,
  Sparkles,
  Wind,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import {
  DASHBOARD_PREVIEW_TABS,
  MOOD_OPTIONS,
} from "@/lib/mentalwellbeing/constants";
import { formatDurationHours } from "@/lib/mentalwellbeing/analytics";
import type { MentalWellbeingOverview } from "@/types/mentalWellbeing";

interface DashboardFeatureCardsProps {
  overview: MentalWellbeingOverview;
}

const PREVIEW_TAB_ICONS = {
  yoga: Sparkles,
  meditation: Headphones,
  acupressure: Hand,
} as const;

export function DashboardFeatureCards({
  overview,
}: DashboardFeatureCardsProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] =
    useState<(typeof DASHBOARD_PREVIEW_TABS)[number]["key"]>("yoga");

  useEffect(() => {
    const node = gridRef.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-feature-card]", {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        delay: 0.12,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    }, node);

    return () => ctx.revert();
  }, []);

  const currentMoodValue = overview.todayCheckIn?.mood ?? null;
  const latestSleepQuality = overview.latestSleep?.qualityScore ?? null;
  const latestSleepDuration = overview.latestSleep
    ? formatDurationHours(overview.latestSleep.durationMinutes)
    : null;
  const latestStressLabel = overview.latestStress?.level
    ? overview.latestStress.level.charAt(0).toUpperCase() +
      overview.latestStress.level.slice(1)
    : null;

  return (
    <section
      aria-label="Mental Wellbeing core features"
      ref={gridRef}
      className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch"
    >
      {/* CARD 1: HERMind — AI Mood & Emotion Tracker */}
      <article
        data-feature-card
        className="xl:col-span-4 flex flex-col rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] hover:shadow-[0_18px_36px_-18px_rgba(75,42,82,0.24)] transition-shadow"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="h-12 w-12 shrink-0 rounded-2xl bg-gradient-to-br from-[#FDE7F1] to-[#F3E6FA] border border-[#F0D1E0] flex items-center justify-center text-[#C45D8B]">
              <SmilePlus className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <Link
                href="/mentalwellbeing/check-in"
                className="inline-flex items-center gap-1.5 text-lg font-display font-semibold text-[#3E2245] hover:text-[#A44E79] transition-colors"
              >
                HERMind
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <p className="text-xs font-medium text-[#7B5D80]">
                AI Mood &amp; Emotion Tracker
              </p>
            </div>
          </div>
        </div>

        <p className="mt-3 text-sm text-[#6E5673] leading-relaxed">
          Track your daily mood, emotions, energy, and gentle reflections to
          notice helpful wellness patterns.
        </p>

        {/* Preview panel */}
        <div className="mt-4 rounded-3xl border border-[#EFE0EA] bg-gradient-to-b from-[#FCF7FB] to-[#F8EEF8] p-4 space-y-3.5">
          <div className="text-center">
            <p className="text-xs font-semibold text-[#4B2A52]">
              How are you feeling today?
            </p>
            <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
              {MOOD_OPTIONS.map((mood) => {
                const isSelected = currentMoodValue === mood.value;
                return (
                  <Link
                    key={mood.value}
                    href={`/mentalwellbeing/check-in?mood=${mood.value}`}
                    title={`Check in as ${mood.label}`}
                    className={`flex flex-col items-center justify-center rounded-xl border px-2 py-1.5 min-w-[46px] transition-transform hover:-translate-y-0.5 ${
                      mood.chipClass
                    } ${isSelected ? mood.activeClass : ""}`}
                  >
                    <span className="text-base leading-none" aria-hidden="true">
                      {mood.emoji}
                    </span>
                    <span className="mt-1 text-[9px] font-semibold">
                      {mood.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-[#EEE1EB] bg-white px-3 py-2.5">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[11px] font-semibold text-[#4B2A52]">
                Your Mood Trend
              </p>
              <span className="text-[10px] font-medium text-[#8B6D90]">
                {overview.moodTrend.length > 0
                  ? `${overview.moodTrend.length} day${overview.moodTrend.length === 1 ? "" : "s"}`
                  : "No entries yet"}
              </span>
            </div>

            {overview.moodTrend.length > 0 ? (
              <div className="h-20 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={overview.moodTrend}
                    margin={{ top: 4, right: 4, left: 4, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="mwMoodFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#C988C6"
                          stopOpacity={0.35}
                        />
                        <stop
                          offset="95%"
                          stopColor="#C988C6"
                          stopOpacity={0.04}
                        />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 10, fill: "#8B6D90" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #EBD6E3",
                        fontSize: "11px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="moodScore"
                      stroke="#9F65B3"
                      strokeWidth={2}
                      fill="url(#mwMoodFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="py-4 text-center text-[11px] text-[#8A7090]">
                Save your first daily check-in to start building your real mood
                trend chart.
              </p>
            )}
          </div>

          <p className="rounded-2xl bg-[#FBEFF6] border border-[#F0DAE6] px-3 py-2 text-[11px] text-[#66416A] text-center leading-relaxed">
            {overview.gentleSuggestion}
          </p>
        </div>

        {/* Key Benefits */}
        <div className="mt-4 rounded-2xl bg-[#FBF3F8] border border-[#F1E0EA] p-3.5 space-y-2">
          <p className="text-xs font-semibold text-[#3E2245]">Key Benefits:</p>
          <ul className="space-y-1.5 text-xs text-[#5E4564]">
            {[
              "Mood Pattern Insights",
              "Personalised Self-Care Tips",
              "Emotional Wellness Summaries",
            ].map((benefit) => (
              <li key={benefit} className="flex items-center gap-2">
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-[#5C8F70]"
                  aria-hidden="true"
                />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto pt-4">
          <Link
            href="/mentalwellbeing/check-in"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#B574C2] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9C5FA8] transition-colors"
          >
            Open HERMind Check-In
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </article>

      {/* CARD 2 (FEATURED): Mindful Moments — Yoga, Meditation & Acupressure */}
      <article
        data-feature-card
        className="xl:col-span-4 relative flex flex-col rounded-[1.75rem] border-2 border-[#EBC980] bg-gradient-to-b from-[#FFFDF9] via-white to-[#FDF1F7] p-5 sm:p-6 shadow-[0_18px_40px_-20px_rgba(145,84,132,0.28)] hover:shadow-[0_22px_46px_-20px_rgba(145,84,132,0.34)] transition-shadow"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="h-12 w-12 shrink-0 rounded-2xl bg-gradient-to-br from-[#FDE7F1] to-[#F3E5FA] border border-[#ECCBD9] flex items-center justify-center text-[#C95F91]">
              <Flower2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <Link
                href="/mentalwellbeing/practices"
                className="inline-flex items-center gap-1.5 text-lg font-display font-semibold text-[#3E2245] hover:text-[#A44E79] transition-colors"
              >
                Mindful Moments
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <p className="text-xs font-medium text-[#7B5D80]">
                Yoga, Meditation &amp; Acupressure
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 shrink-0 rounded-full bg-gradient-to-r from-[#FCE4A7] to-[#F7D68A] border border-[#EBC56B] px-2.5 py-1 text-[10px] font-semibold text-[#69480F]">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Featured
          </span>
        </div>

        <p className="mt-3 text-sm text-[#6E5673] leading-relaxed">
          Unwind with beginner-friendly yoga flows, calming guided meditation,
          and an educational acupressure guide.
        </p>

        {/* Interactive 3-tab preview bar */}
        <div
          role="tablist"
          aria-label="Preview Mindful Moments categories"
          className="mt-4 grid grid-cols-3 gap-1.5 rounded-full border border-[#ECD6E3] bg-[#FAF2F8] p-1"
        >
          {DASHBOARD_PREVIEW_TABS.map((tab) => {
            const TabIcon = PREVIEW_TAB_ICONS[tab.key];
            const isSelected = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center justify-center gap-1 rounded-full px-2 py-1.5 text-[11px] font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#9F6DB5] text-white shadow-sm"
                    : "text-[#6B4A73] hover:bg-white/80"
                }`}
              >
                <TabIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Three cohesive visual preview tiles */}
        <div className="mt-3.5 grid grid-cols-3 gap-2">
          {DASHBOARD_PREVIEW_TABS.map((tab) => {
            const isSelected = activeTab === tab.key;
            return (
              <Link
                key={tab.key}
                href={tab.href}
                className={`group flex flex-col rounded-2xl border p-1.5 transition-all ${
                  isSelected
                    ? "border-[#B57CC8] bg-[#FCF4FC] ring-2 ring-[#DFC2EB]"
                    : "border-[#F0DCE6] bg-white hover:border-[#D6B1DD]"
                }`}
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#FFF8FA]">
                  <Image
                    src={tab.imagePath}
                    alt={tab.caption}
                    fill
                    sizes="(max-width: 1280px) 30vw, 130px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <p className="mt-1.5 text-center text-[10px] font-semibold text-[#3E2245] leading-tight px-0.5">
                  {tab.caption}
                </p>
                <p className="text-center text-[9px] text-[#8B6D90] mt-0.5">
                  {tab.duration}
                </p>
              </Link>
            );
          })}
        </div>

        {/* Key Benefits (non-clinical wording) */}
        <div className="mt-4 rounded-2xl bg-[#FCEEF5] border border-[#F0D6E4] p-3.5 space-y-2">
          <p className="text-xs font-semibold text-[#3E2245]">Key Benefits:</p>
          <ul className="space-y-1.5 text-xs text-[#5E4564]">
            {[
              "Supports relaxation & calm focus",
              "Gentle stretching & breath awareness",
              "Educational acupressure context",
            ].map((benefit) => (
              <li key={benefit} className="flex items-center gap-2">
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-[#5C8F70]"
                  aria-hidden="true"
                />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto pt-4">
          <Link
            href={`/mentalwellbeing/practices?tab=${activeTab}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D57AA8] to-[#A670B9] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 shadow-[0_8px_20px_-10px_rgba(166,112,185,0.65)] transition"
          >
            Explore Mindful Moments
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </article>

      {/* CARD 3: Sleep & Stress Wellness Monitor */}
      <article
        data-feature-card
        className="xl:col-span-4 flex flex-col rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] hover:shadow-[0_18px_36px_-18px_rgba(75,42,82,0.24)] transition-shadow"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="h-12 w-12 shrink-0 rounded-2xl bg-gradient-to-br from-[#EFE8FA] to-[#F9E8F2] border border-[#E2D2EE] flex items-center justify-center text-[#7E5EA5]">
              <Moon className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <Link
                href="/mentalwellbeing/sleep"
                className="inline-flex items-center gap-1.5 text-lg font-display font-semibold text-[#3E2245] hover:text-[#7E5EA5] transition-colors leading-snug"
              >
                Sleep &amp; Stress Monitor
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <p className="text-xs font-medium text-[#7B5D80]">
                Rest &amp; Daily Tension Balance
              </p>
            </div>
          </div>
        </div>

        <p className="mt-3 text-sm text-[#6E5673] leading-relaxed">
          Record sleep routines and daily stress reflections side by side for
          steadier rest habits.
        </p>

        {/* Sleep illustration */}
        <div className="mt-4 relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#EFE0EA] bg-[#F7EDF7]">
          <Image
            src="/mentalwellbeing/sleep-wellness.jpg"
            alt="Peaceful woman resting under a soft lavender blanket"
            fill
            sizes="(max-width: 1280px) 100vw, 380px"
            className="object-cover"
          />
        </div>

        {/* Real stat tiles (no fabricated values) */}
        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          <Link
            href="/mentalwellbeing/sleep"
            className="rounded-2xl border border-[#E8D7EC] bg-[#FAF4FC] p-3 text-center hover:bg-[#F4E9F8] transition-colors"
          >
            <span className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-white border border-[#E4D1EB] text-[#7D5EA3]">
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <p className="mt-1.5 text-[11px] font-medium text-[#6B4E73]">
              Sleep Quality
            </p>
            <p className="mt-0.5 text-lg font-display font-semibold text-[#3E2245]">
              {latestSleepQuality !== null ? `${latestSleepQuality}%` : "—"}
            </p>
            <p className="text-[10px] font-medium text-[#8B6D90]">
              {latestSleepDuration ?? "Log your rest"}
            </p>
          </Link>

          <Link
            href="/mentalwellbeing/stress"
            className="rounded-2xl border border-[#F0D8E4] bg-[#FDF4F8] p-3 text-center hover:bg-[#FAEAF1] transition-colors"
          >
            <span className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-white border border-[#ECD1DF] text-[#BC618C]">
              <Wind className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <p className="mt-1.5 text-[11px] font-medium text-[#6B4E73]">
              Stress Level
            </p>
            <p className="mt-0.5 text-lg font-display font-semibold text-[#3E2245]">
              {latestStressLabel ?? "—"}
            </p>
            <p className="text-[10px] font-medium text-[#8B6D90]">
              {latestStressLabel ? "Latest reflection" : "Add check-in"}
            </p>
          </Link>
        </div>

        {/* Key Benefits */}
        <div className="mt-4 rounded-2xl bg-[#F8F1FA] border border-[#EBDCF0] p-3.5 space-y-2">
          <p className="text-xs font-semibold text-[#3E2245]">Key Benefits:</p>
          <ul className="space-y-1.5 text-xs text-[#5E4564]">
            {[
              "Track bedtime & sleep quality",
              "Notice everyday stress patterns",
              "Practical sleep hygiene habits",
            ].map((benefit) => (
              <li key={benefit} className="flex items-center gap-2">
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-[#5C8F70]"
                  aria-hidden="true"
                />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto pt-4 grid grid-cols-2 gap-2">
          <Link
            href="/mentalwellbeing/sleep"
            className="inline-flex items-center justify-center gap-1 rounded-full bg-[#8D6FB2] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#775A9B] transition-colors"
          >
            Sleep Tracker
          </Link>
          <Link
            href="/mentalwellbeing/stress"
            className="inline-flex items-center justify-center gap-1 rounded-full border border-[#D8B6CB] bg-white px-3 py-2.5 text-xs font-semibold text-[#6A3C6E] hover:bg-[#FCEFF5] transition-colors"
          >
            Stress Monitor
          </Link>
        </div>
      </article>
    </section>
  );
}
