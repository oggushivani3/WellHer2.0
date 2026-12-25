"use client";

import { useState } from "react";
import { Droplets, Flame, Dumbbell, Sparkles, CheckCircle2 } from "lucide-react";

const WEEKLY_BARS = [
  { day: "Mon", height: 68 },
  { day: "Tue", height: 76 },
  { day: "Wed", height: 92 },
  { day: "Thu", height: 64 },
  { day: "Fri", height: 78 },
  { day: "Sat", height: 96 },
  { day: "Sun", height: 60 },
];

/**
 * Interactive sample preview card inspired by the WellHer nutrition dashboard.
 * Clearly labeled as an illustrative preview (real user tracking lives inside NutriTech).
 */
export function InteractivePreview() {
  const [glasses, setGlasses] = useState(6);
  const goalGlasses = 8;
  const liters = (glasses * 0.25).toFixed(2).replace(/\.00$/, "");
  const hydrationPct = Math.round((glasses / goalGlasses) * 100);
  const dailyGoalPct = Math.min(100, 63 + Math.round((glasses / goalGlasses) * 20));
  const circumference = 2 * Math.PI * 44;
  const dashOffset = circumference - (dailyGoalPct / 100) * circumference;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6">
      {/* Animated Nutrition Ring + Lavender Weekly Bars */}
      <div className="xl:col-span-7 rounded-[1.75rem] sm:rounded-[2rem] border border-line bg-surface p-5 sm:p-7 shadow-card card-lift space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-berry-dark">
              Interactive preview
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-ink mt-0.5">
              Daily Nutrition Snapshot
            </h3>
          </div>
          <span className="rounded-full bg-lavender-soft border border-lavender-border px-3.5 py-1 text-xs font-semibold text-lavender-dark whitespace-nowrap">
            Sample Week
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-6 items-center">
          {/* Animated circular goal ring */}
          <div className="md:col-span-4 flex justify-center">
            <div className="relative h-28 w-28 sm:h-32 sm:w-32 flex items-center justify-center">
              <svg
                viewBox="0 0 108 108"
                className="h-full w-full -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="54"
                  cy="54"
                  r="44"
                  fill="none"
                  stroke="#E7F7EF"
                  strokeWidth="10"
                />
                <circle
                  cx="54"
                  cy="54"
                  r="44"
                  fill="none"
                  stroke="#45A379"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl sm:text-2xl font-bold text-ink tabular-nums">
                  {dailyGoalPct}%
                </span>
                <span className="text-[11px] font-medium text-ink-muted">
                  Daily Goal
                </span>
              </div>
            </div>
          </div>

          {/* Sample nutrient metrics */}
          <div className="md:col-span-4 space-y-3.5 flex flex-col items-start sm:items-stretch">
            <div className="flex items-center gap-3 w-full">
              <span className="h-9 w-9 rounded-xl bg-peach-soft border border-peach-border flex items-center justify-center text-peach-dark shrink-0">
                <Flame className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] text-ink-soft">Calories Logged</p>
                <p className="text-sm font-bold text-ink whitespace-nowrap">
                  1,250 / 1,600 kcal
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 w-full">
              <span className="h-9 w-9 rounded-xl bg-lavender-soft border border-lavender-border flex items-center justify-center text-lavender-dark shrink-0">
                <Dumbbell className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] text-ink-soft">Protein</p>
                <p className="text-sm font-bold text-ink whitespace-nowrap">
                  68 / 80 g
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 w-full">
              <span className="h-9 w-9 rounded-xl bg-sky-soft border border-sky-border flex items-center justify-center text-sky shrink-0">
                <Droplets className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] text-ink-soft">Water Intake</p>
                <p className="text-sm font-bold text-ink tabular-nums whitespace-nowrap">
                  {liters} L / 2 L
                </p>
              </div>
            </div>
          </div>

          {/* Soft lavender weekly bars */}
          <div className="sm:col-span-2 md:col-span-4">
            <div className="flex items-end justify-between gap-2 h-28 px-1 sm:px-2 pt-2">
              {WEEKLY_BARS.map((bar, i) => (
                <div
                  key={bar.day}
                  className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                >
                  <div
                    className="w-full max-w-[16px] rounded-full bg-gradient-to-t from-lavender to-[#D8BFF5] animate-bar-rise hover:from-berry hover:to-lavender transition-colors"
                    style={{
                      height: `${bar.height}%`,
                      animationDelay: `${i * 75}ms`,
                    }}
                    title={`${bar.day}: illustrative consistency`}
                  />
                  <span className="text-[10px] font-medium text-ink-soft">
                    {bar.day}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Clickable Water Glasses (4x2 on small phones, 8x1 on tablet/desktop) */}
      <div className="xl:col-span-5 rounded-[1.75rem] sm:rounded-[2rem] border border-sky-border/80 bg-gradient-to-br from-surface via-surface to-sky-soft/60 p-5 sm:p-7 shadow-card card-lift flex flex-col justify-between gap-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sky">
              Tap to try
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-ink mt-0.5">
              Water Intake Tracker
            </h3>
          </div>
          <span className="h-10 w-10 rounded-2xl bg-sky-soft border border-sky-border flex items-center justify-center text-sky shrink-0">
            <Droplets className="h-5 w-5" />
          </span>
        </div>

        <div className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-2xl sm:text-3xl font-bold text-ink tabular-nums">
              {liters}{" "}
              <span className="text-sm sm:text-base font-medium text-ink-muted">
                L / 2 L
              </span>
            </p>
            <span className="inline-flex items-center gap-1 rounded-full bg-sage-soft border border-sage-border px-2.5 py-1 text-xs font-semibold text-sage-dark whitespace-nowrap">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              {hydrationPct}%
            </span>
          </div>

          <div className="h-2.5 w-full rounded-full bg-sky-soft overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky to-[#7FB3EC] transition-all duration-500 ease-out"
              style={{ width: `${hydrationPct}%` }}
            />
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 sm:gap-2 pt-2">
            {Array.from({ length: goalGlasses }).map((_, idx) => {
              const filled = idx < glasses;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setGlasses(idx + 1 === glasses ? idx : idx + 1)}
                  aria-label={`Set water intake to ${idx + 1} glasses`}
                  className={`group relative h-12 min-w-[40px] sm:min-w-0 rounded-b-xl rounded-t-sm border-2 transition-all duration-300 cursor-pointer hover:-translate-y-1 active:scale-95 overflow-hidden ${
                    filled
                      ? "border-sky bg-sky-soft"
                      : "border-line-strong bg-surface hover:border-sky/60"
                  }`}
                >
                  <span
                    className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky to-[#87BDF3] transition-all duration-500 ease-out ${
                      filled ? "h-[82%]" : "h-0"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <p className="flex items-center gap-1.5 text-xs text-ink-muted">
          <Sparkles className="h-3.5 w-3.5 text-berry shrink-0" />
          Illustrative demo preview — sign up to save your real daily logs.
        </p>
      </div>
    </div>
  );
}
