"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Droplets,
  HeartPulse,
  Moon,
  Smile,
  Sparkles,
  Wind,
} from "lucide-react";
import type { MoodType } from "@/types/mentalWellbeing";
import {
  CONNECTED_MOOD_OPTIONS,
  MOOD_FOOD_SUGGESTIONS,
  type MoodPatternRow,
} from "@/lib/nutriher/nutrition-mood-connection";
import {
  BotanicalBranchAccent,
  ClayHeartEmblem,
} from "@/components/common/BotanicalIllustrations";

interface MoodConnectionClientProps {
  latestMood: MoodType | null;
  latestMoodDate: string | null;
  initialRows: MoodPatternRow[];
  initialInsights: string[];
  isPreview?: boolean;
}

const MW_LINKS = [
  {
    href: "/mentalwellbeing/check-in",
    label: "Mood Check-In",
    desc: "Log mood, energy & stress",
    icon: Smile,
    tone: "bg-[#fce7f3]/80 border-[#f9a8d4] text-[#a84077]",
  },
  {
    href: "/mentalwellbeing/sleep",
    label: "Sleep Tracker",
    desc: "View or log rest hours",
    icon: Moon,
    tone: "bg-[#e9d5ff]/75 border-[#d8b4fe] text-[#6d46a3]",
  },
  {
    href: "/mentalwellbeing/stress",
    label: "Stress Support",
    desc: "Check stress levels",
    icon: Wind,
    tone: "bg-[#ffd6c2]/75 border-[#f9bfa3] text-[#b65f3d]",
  },
  {
    href: "/mentalwellbeing/insights",
    label: "MW Insights",
    desc: "Full wellbeing trends",
    icon: HeartPulse,
    tone: "bg-[#d1fae5]/80 border-[#a7f3d0] text-[#347d69]",
  },
];

export function MoodConnectionClient({
  latestMood,
  latestMoodDate,
  initialRows,
  initialInsights,
  isPreview = false,
}: MoodConnectionClientProps) {
  const [selectedMood, setSelectedMood] = useState<MoodType>(
    latestMood ?? "calm"
  );
  const suggestion = MOOD_FOOD_SUGGESTIONS[selectedMood];

  return (
    <div className="space-y-6">
      {/* Connected Hero */}
      <section className="relative overflow-hidden rounded-[2.25rem] border border-[#f9bfa3] bg-gradient-to-br from-[#ffd6c2]/70 via-[#fff9f5] to-[#fce7f3]/70 p-6 sm:p-8 shadow-soft">
        <BotanicalBranchAccent className="pointer-events-none absolute -top-3 -right-3 w-28 h-28 opacity-75 animate-botanical-sway hidden sm:block" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-[#f9bfa3] px-3.5 py-1 text-xs font-semibold text-[#b65f3d]">
              <Sparkles className="h-3.5 w-3.5" />
              Feature 8 · Connected to Mental Wellbeing
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#56345f]">
              Food ideas matched to your mood
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              No duplicate check-in form needed — this page connects directly to
              your existing <strong>Mental Wellbeing</strong> logs and pairs
              your mood with gentle nourishing food suggestions.
            </p>
            {latestMood && latestMoodDate ? (
              <p className="inline-flex items-center gap-1.5 rounded-full bg-[#d1fae5] border border-[#a7f3d0] px-3 py-1 text-xs font-semibold text-[#266151]">
                Latest Mental Wellbeing mood ({latestMoodDate}):{" "}
                <span className="capitalize">{latestMood}</span>
              </p>
            ) : (
              <p className="text-xs text-ink-muted">
                {isPreview
                  ? "Previewing sample mood picks — sign in and log inside Mental Wellbeing to auto-sync your latest mood."
                  : "No Mental Wellbeing check-in found yet — pick a mood below or log one in Mental Wellbeing!"}
              </p>
            )}
          </div>

          <div className="hidden md:flex h-20 w-20 rounded-3xl bg-white/95 border-2 border-white shadow-hover items-center justify-center shrink-0 animate-float-slow">
            <ClayHeartEmblem className="w-14 h-14" />
          </div>
        </div>
      </section>

      {/* Direct Links to Existing Mental Wellbeing Pages */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {MW_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group rounded-3xl border p-4 shadow-card bloom-card-3d flex flex-col justify-between gap-2 ${item.tone}`}
            >
              <div className="flex items-center justify-between">
                <Icon className="h-5 w-5" />
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#56345f]">{item.label}</p>
                <p className="text-[11px] text-ink-muted">{item.desc}</p>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Interactive Mood Selector & Food Suggestions */}
      <section className="space-y-4">
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-semibold text-[#56345f]">
            How are you feeling right now?
          </h2>
          <div className="flex flex-wrap gap-2">
            {CONNECTED_MOOD_OPTIONS.map((opt) => {
              const active = selectedMood === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSelectedMood(opt.value)}
                  className={`min-h-[42px] rounded-full border px-4 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? "bg-[#347d69] text-white border-[#347d69] shadow-card scale-[1.03]"
                      : "bg-white text-[#56345f] border-[#f9d8e9] hover:border-[#347d69]/60"
                  }`}
                >
                  <span>{opt.emoji}</span>
                  <span>{opt.label}</span>
                  {latestMood === opt.value && (
                    <span className="ml-1 rounded-full bg-white/25 px-1.5 py-0.5 text-[10px]">
                      Latest
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Suggested Food Card for Selected Mood */}
        <article
          className={`rounded-[2rem] border bg-gradient-to-br p-6 sm:p-8 shadow-card space-y-5 ${suggestion.accent}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#347d69]">
                {suggestion.emoji} {suggestion.label} · Nourishing Pairings
              </p>
              <h3 className="font-display text-2xl font-bold text-[#56345f]">
                {suggestion.headline}
              </h3>
              <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
                {suggestion.why}
              </p>
            </div>
            <Link
              href="/nutritech/diary"
              className="inline-flex items-center justify-center gap-2 min-h-[42px] rounded-full bg-[#347d69] text-white px-5 text-xs sm:text-sm font-semibold hover:bg-[#266151] transition-colors shrink-0"
            >
              <BookOpen className="h-4 w-4" />
              Log a meal
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {suggestion.foods.map((food) => (
              <div
                key={food.name}
                className="rounded-3xl border border-white bg-white/90 p-4 shadow-sm flex items-center gap-3.5 bloom-card-3d"
              >
                {food.image ? (
                  <div className="relative h-16 w-16 rounded-2xl overflow-hidden border border-[#f9d8e9] shrink-0">
                    <Image
                      src={food.image}
                      alt={food.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-16 w-16 rounded-2xl bg-[#d1fae5]/75 border border-[#a7f3d0] flex items-center justify-center text-2xl shrink-0">
                    {suggestion.emoji}
                  </div>
                )}
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-semibold text-[#56345f] leading-snug">
                    {food.name}
                  </p>
                  <p className="text-xs text-ink-muted">{food.portion}</p>
                  <span className="inline-block rounded-full bg-[#d1fae5] px-2 py-0.5 text-[10px] font-semibold text-[#266151]">
                    {food.tag}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1 text-xs text-[#56345f]">
            <p className="inline-flex items-center gap-1.5 rounded-2xl bg-white/85 border border-[#bedbf9] px-3.5 py-2">
              <Droplets className="h-4 w-4 text-[#4a89d6] shrink-0" />
              <span>
                <strong>Hydration:</strong> {suggestion.hydrationTip}
              </span>
            </p>
            <p className="rounded-2xl bg-white/75 border border-[#f9d8e9] px-3.5 py-2 text-ink-muted">
              {suggestion.avoidNote}
            </p>
          </div>
        </article>
      </section>

      {/* Connected Insights + Side-by-Side 7-Day Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 rounded-[2rem] border border-line bg-surface p-6 shadow-card space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#56345f]">
            Combined insights
          </h2>
          <ul className="space-y-2.5 text-sm leading-relaxed">
            {initialInsights.map((tip) => (
              <li
                key={tip}
                className="rounded-2xl bg-[#e9d5ff]/50 border border-[#d8b4fe] px-4 py-3 text-[#56345f]"
              >
                {tip}
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-ink-soft">
            Educational patterns only — not medical or mental health diagnoses.
          </p>
        </section>

        <section className="lg:col-span-7 rounded-[2rem] border border-line bg-surface p-6 shadow-card overflow-x-auto">
          <h2 className="font-display text-xl font-semibold text-[#56345f] mb-3">
            Last 7 days (Mental Wellbeing × NutriTech)
          </h2>
          <table className="w-full text-xs text-left min-w-[480px]">
            <thead>
              <tr className="border-b border-line text-ink-soft">
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">Mood (MW)</th>
                <th className="py-2 pr-3">Energy</th>
                <th className="py-2 pr-3">Sleep</th>
                <th className="py-2 pr-3">Protein</th>
                <th className="py-2">Water</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {initialRows.map((r) => (
                <tr key={r.date}>
                  <td className="py-2.5 pr-3 font-medium text-[#56345f]">{r.date}</td>
                  <td className="py-2.5 pr-3 capitalize text-ink-muted">{r.mood ?? "—"}</td>
                  <td className="py-2.5 pr-3">{r.energyLevel ? `${r.energyLevel}/5` : "—"}</td>
                  <td className="py-2.5 pr-3">{r.sleepHours !== null ? `${r.sleepHours}h` : "—"}</td>
                  <td className="py-2.5 pr-3">{r.proteinG}g</td>
                  <td className="py-2.5">{r.waterMl} ml</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
