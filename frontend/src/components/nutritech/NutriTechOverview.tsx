"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Droplets,
  Flame,
  Minus,
  Plus,
  Sparkles,
  Target,
  Utensils,
} from "lucide-react";
import {
  BotanicalBranchAccent,
  ClaySproutEmblem,
} from "@/components/common/BotanicalIllustrations";
import {
  MEAL_TYPES,
  type DailyTrackerBundle,
  type NutritionStreakDTO,
} from "@/types/nutrition";
import { safePercentage } from "@/lib/nutritech/calculations";
import { formatDateKeyLabel } from "@/lib/nutritech/dates";

interface NutriTechOverviewProps {
  initialBundle: DailyTrackerBundle;
}

const WATER_STEP_ML = 250;

export function NutriTechOverview({ initialBundle }: NutriTechOverviewProps) {
  const [summary, setSummary] = useState(initialBundle.summary);
  const [streak, setStreak] = useState<NutritionStreakDTO>(initialBundle.streak);
  const [recentDays, setRecentDays] = useState(initialBundle.recentDays);
  const [updatingWater, setUpdatingWater] = useState(false);
  const [waterError, setWaterError] = useState<string | null>(null);

  const targets = initialBundle.targets;
  const caloriePct = safePercentage(summary.calories, targets.dailyCalorieTarget);
  const ringPct = Math.min(100, caloriePct);
  const waterPct = safePercentage(summary.waterMl, targets.dailyWaterTargetMl);
  const glassesFilled = Math.round(summary.waterMl / WATER_STEP_ML);
  const targetGlasses = Math.max(
    4,
    Math.min(12, Math.ceil(targets.dailyWaterTargetMl / WATER_STEP_ML))
  );

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (ringPct / 100) * circumference;

  const macroRows = [
    {
      label: "Protein",
      value: summary.proteinG,
      target: targets.dailyProteinTargetG,
      unit: "g",
      barColor: "bg-lavender",
      pillBg: "bg-lavender-soft text-lavender-dark",
    },
    {
      label: "Carbs",
      value: summary.carbsG,
      target: targets.dailyCarbsTargetG,
      unit: "g",
      barColor: "bg-berry",
      pillBg: "bg-berry-soft text-berry-dark",
    },
    {
      label: "Fats",
      value: summary.fatG,
      target: targets.dailyFatTargetG,
      unit: "g",
      barColor: "bg-peach",
      pillBg: "bg-peach-soft text-peach-dark",
    },
    {
      label: "Fiber",
      value: summary.fiberG,
      target: targets.dailyFiberTargetG,
      unit: "g",
      barColor: "bg-sage",
      pillBg: "bg-sage-soft text-sage-dark",
    },
  ];

  const handleWaterChange = async (payload: { deltaMl?: number; waterMl?: number }) => {
    setUpdatingWater(true);
    setWaterError(null);
    try {
      const response = await fetch("/api/nutritech/water", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: summary.date, ...payload }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setWaterError(json.message ?? "Could not update water intake.");
        return;
      }
      setSummary(json.data.summary);
      setStreak(json.data.streak);
      setRecentDays((prev) =>
        prev.map((day) => (day.date === json.data.summary.date ? json.data.summary : day))
      );
    } catch {
      setWaterError("Network error while updating water intake.");
    } finally {
      setUpdatingWater(false);
    }
  };

  const maxWeekCalories = Math.max(
    targets.dailyCalorieTarget,
    ...recentDays.map((d) => d.calories)
  );

  return (
    <div className="space-y-6">
      {/* Botanical Bloom Header Banner with 3D Clay Food Plate */}
      <section className="relative overflow-hidden rounded-[2.25rem] border border-[#a7f3d0] bg-gradient-to-br from-[#d1fae5]/85 via-[#fff9f5] to-[#fce7f3]/70 p-6 sm:p-8 shadow-soft">
        <BotanicalBranchAccent className="pointer-events-none absolute -top-3 -right-3 w-28 h-28 opacity-75 animate-botanical-sway hidden sm:block" />
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-[#a7f3d0] px-3 py-1 text-xs font-semibold text-[#347d69]">
                <Sparkles className="h-3.5 w-3.5" />
                NutriHer · {formatDateKeyLabel(initialBundle.date)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fce7f3] border border-[#f9a8d4] px-3 py-1 text-xs font-semibold text-[#56345f]">
                <Flame className="h-3.5 w-3.5 text-[#e58d67]" />
                {streak.currentStreak} day{streak.currentStreak === 1 ? "" : "s"} logging
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#56345f]">
              Today&apos;s nourishment
            </h1>
            <p className="text-sm text-ink-muted max-w-xl leading-relaxed">
              Every number below comes straight from your saved food diary and
              water logs. Log consistently at your own pace—no perfection
              required.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/nutritech/diary"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-full bg-[#347d69] text-white hover:bg-[#266151] px-5 py-2.5 text-sm font-semibold shadow-card transition-all duration-200 hover:-translate-y-0.5"
              >
                <BookOpen className="h-4 w-4" />
                Log a meal
              </Link>
              <Link
                href="/nutritech/tracker"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-full border border-[#f9a8d4] bg-white/95 text-[#56345f] hover:bg-[#fce7f3] px-5 py-2.5 text-sm font-semibold transition-colors"
              >
                <Target className="h-4 w-4 text-[#347d69]" />
                Edit targets
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center lg:justify-end">
            <div className="relative w-44 h-44 sm:w-52 sm:h-52">
              <div className="relative h-full w-full rounded-[2rem] overflow-hidden border-2 border-white shadow-hover bg-[#e8f8f0] animate-float-slow">
                <Image
                  src="/images/bloom-hero-bowl.jpg"
                  alt="Pastel 3D ceramic bowl filled with avocado, broccoli, orange slices, berries, and mint leaves"
                  fill
                  sizes="208px"
                  className="object-cover scale-[1.03]"
                />
              </div>
              <div className="flex items-center justify-center h-11 w-11 rounded-2xl bg-white/95 border border-[#a7f3d0] shadow-card absolute -bottom-2 -left-2 animate-gentle-bounce">
                <ClaySproutEmblem className="w-8 h-8" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Summary Row: Daily Goal Ring + Water Tracker */}
      <div className="grid grid-cols-1 min-[1200px]:grid-cols-12 gap-6">
        {/* Nutrition Snapshot Card */}
        <section className="min-[1200px]:col-span-7 rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sage-dark">
                Daily Nutrition Snapshot
              </p>
              <h2 className="font-display text-2xl font-semibold text-ink mt-0.5">
                {summary.calories.toLocaleString()} /{" "}
                {targets.dailyCalorieTarget.toLocaleString()} kcal
              </h2>
            </div>
            <span className="rounded-full bg-cream-soft border border-line px-3 py-1 text-xs font-medium text-ink-muted">
              {summary.entryCount} {summary.entryCount === 1 ? "entry" : "entries"} today
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
            {/* SVG Goal Ring */}
            <div className="relative h-36 w-36 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#f0dde8"
                  strokeWidth="12"
                />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#45a379"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-2xl font-bold text-ink">
                  {caloriePct}%
                </span>
                <span className="text-[11px] text-ink-muted">Daily guide</span>
              </div>
            </div>

            {/* Macro Progress Bars */}
            <div className="flex-1 w-full space-y-3.5">
              {macroRows.map((macro) => {
                const pct = Math.min(100, safePercentage(macro.value, macro.target));
                return (
                  <div key={macro.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-medium text-ink">{macro.label}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${macro.pillBg}`}>
                        {macro.value} / {macro.target} {macro.unit}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-cream-soft overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${macro.barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Quick Water Intake Card */}
        <section className="min-[1200px]:col-span-5 rounded-[2rem] border border-sky-border/80 bg-gradient-to-b from-sky-soft/65 to-surface p-6 sm:p-7 shadow-card flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sky">
                Hydration
              </p>
              <h2 className="font-display text-2xl font-semibold text-ink mt-0.5">
                {(summary.waterMl / 1000).toFixed(2)} L{" "}
                <span className="text-sm font-sans font-normal text-ink-muted">
                  / {(targets.dailyWaterTargetMl / 1000).toFixed(2)} L
                </span>
              </h2>
            </div>
            <span className="h-10 w-10 rounded-2xl bg-surface border border-sky-border flex items-center justify-center text-sky shrink-0">
              <Droplets className="h-5 w-5" />
            </span>
          </div>

          {/* Clickable water glasses */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-4 sm:grid-cols-6 xl:grid-cols-4 gap-2">
              {Array.from({ length: targetGlasses }).map((_, idx) => {
                const filled = idx < glassesFilled;
                const glassNumber = idx + 1;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={updatingWater}
                    onClick={() =>
                      handleWaterChange({
                        waterMl:
                          filled && glassNumber === glassesFilled
                            ? idx * WATER_STEP_ML
                            : glassNumber * WATER_STEP_ML,
                      })
                    }
                    aria-label={`Set water intake to ${glassNumber * WATER_STEP_ML} ml`}
                    className={`h-11 rounded-2xl border transition-all duration-200 cursor-pointer flex items-center justify-center text-[11px] font-semibold ${
                      filled
                        ? "bg-gradient-to-b from-[#6ea8ea] to-sky border-sky text-white shadow-xs"
                        : "bg-surface border-line-strong text-ink-soft hover:border-sky"
                    }`}
                  >
                    {glassNumber * WATER_STEP_ML}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-ink-muted">
              {waterPct}% of daily hydration guide · Tap any glass (ml)
            </p>
            {waterError && (
              <p className="text-xs text-berry-dark font-medium">{waterError}</p>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={updatingWater || summary.waterMl <= 0}
              onClick={() => handleWaterChange({ deltaMl: -WATER_STEP_ML })}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-full border border-line-strong bg-surface text-sm font-medium text-ink hover:bg-cream-soft disabled:opacity-50 cursor-pointer"
            >
              <Minus className="h-4 w-4" />
              250 ml
            </button>
            <button
              type="button"
              disabled={updatingWater}
              onClick={() => handleWaterChange({ deltaMl: WATER_STEP_ML })}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-full bg-sky text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              250 ml
            </button>
          </div>
        </section>
      </div>

      {/* Bottom Row: Today's Meals + 7-Day Logging Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Meals logged today */}
        <section className="lg:col-span-7 rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-berry-dark">
                Today&apos;s Meals
              </p>
              <h2 className="font-display text-xl font-semibold text-ink">
                Food diary breakdown
              </h2>
            </div>
            <Link
              href="/nutritech/diary"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sage-dark hover:underline"
            >
              Open diary
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {MEAL_TYPES.map((meal) => {
              const mealLogs = initialBundle.logs.filter(
                (l) => l.mealType === meal.key
              );
              const mealCalories = mealLogs.reduce(
                (sum, l) => sum + l.nutrientSnapshot.calories,
                0
              );
              return (
                <Link
                  key={meal.key}
                  href={`/nutritech/diary?date=${initialBundle.date}`}
                  className="rounded-2xl border border-line bg-cream/60 hover:bg-sage-soft/40 hover:border-sage-border p-4 transition-colors space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                      <Utensils className="h-4 w-4 text-sage-dark" />
                      {meal.label}
                    </span>
                    <span className="text-xs font-semibold text-ink-muted">
                      {mealLogs.length > 0 ? `${mealCalories} kcal` : "Empty"}
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted truncate">
                    {mealLogs.length > 0
                      ? mealLogs.map((l) => l.foodName).join(", ")
                      : meal.hint}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 7-day logging snapshot */}
        <section className="lg:col-span-5 rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card flex flex-col justify-between gap-5">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-lavender-dark">
              Last 7 Days
            </p>
            <h2 className="font-display text-xl font-semibold text-ink">
              Consistent logging view
            </h2>
            <p className="text-xs text-ink-muted">
              Longest streak: {streak.longestStreak} day
              {streak.longestStreak === 1 ? "" : "s"}
            </p>
          </div>

          <div className="h-36 flex items-end justify-between gap-2 pt-4">
            {recentDays.map((day) => {
              const heightPct =
                day.calories > 0
                  ? Math.max(12, Math.round((day.calories / maxWeekCalories) * 100))
                  : 6;
              const label = day.date.slice(8); // DD
              const isToday = day.date === initialBundle.date;
              return (
                <div
                  key={day.date}
                  className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                  title={`${day.date}: ${day.calories} kcal · ${day.waterMl} ml water`}
                >
                  <div className="w-full max-w-[28px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-full transition-all duration-500 ${
                        day.calories > 0
                          ? isToday
                            ? "bg-gradient-to-t from-berry to-lavender"
                            : "bg-lavender/75"
                          : "bg-line"
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-medium ${
                      isToday ? "text-berry-dark font-semibold" : "text-ink-soft"
                    }`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Gentle disclaimer */}
      <p className="text-xs text-ink-soft leading-relaxed px-1">
        Educational reference values from the starter catalog are approximate
        estimates—check packaged labels for exact nutrition information.
      </p>
    </div>
  );
}
