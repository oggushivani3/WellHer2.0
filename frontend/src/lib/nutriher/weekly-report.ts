/**
 * Feature 10: Weekly Nutrition Intelligence Report
 * Uses exact non-judgmental 7-day emoji tracker:
 * - 🥦✨ Balanced logged day
 * - 🥹🥣 Needs more attention / incomplete logging
 * - 🍕🎉 Less nutrient-dense foods dominate
 * - 🕵️‍♀️📭 No entries recorded
 */
import type {
  DailyNutritionDTO,
  NutritionStreakDTO,
  NutritionTargets,
} from "@/types/nutrition";
import { safePercentage } from "@/lib/nutritech/calculations";

export type DayEmojiCode = "balanced" | "needs_attention" | "treat_heavy" | "empty";

export interface WeeklyDayReport {
  date: string;
  shortLabel: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  waterMl: number;
  entryCount: number;
  emoji: string;
  code: DayEmojiCode;
  tooltip: string;
}

export interface WeeklyNutritionReport {
  startDate: string;
  endDate: string;
  daysLogged: number;
  avgCalories: number;
  avgProteinG: number;
  avgFiberG: number;
  avgWaterMl: number;
  streak: NutritionStreakDTO;
  days: WeeklyDayReport[];
  highlights: string[];
}

export function classifyDayEmoji(
  day: DailyNutritionDTO,
  targets: NutritionTargets
): { emoji: string; code: DayEmojiCode; tooltip: string } {
  if (day.entryCount === 0 && day.waterMl === 0) {
    return {
      emoji: "🕵️‍♀️📭",
      code: "empty",
      tooltip: "No entries recorded — totally okay, log whenever you feel ready.",
    };
  }

  const calPct = safePercentage(day.calories, targets.dailyCalorieTarget);
  const fiberPct = safePercentage(day.fiberG, targets.dailyFiberTargetG);
  const proteinPct = safePercentage(day.proteinG, targets.dailyProteinTargetG);
  const waterPct = safePercentage(day.waterMl, targets.dailyWaterTargetMl);

  if (calPct >= 65 && (proteinPct >= 60 || fiberPct >= 55) && waterPct >= 50) {
    return {
      emoji: "🥦✨",
      code: "balanced",
      tooltip: "Balanced logged day — nice mix of nourishment and hydration!",
    };
  }

  if (calPct >= 85 && fiberPct < 35 && proteinPct < 45) {
    return {
      emoji: "🍕🎉",
      code: "treat_heavy",
      tooltip: "Less nutrient-dense foods led today — enjoy life, and add veggies or water next meal.",
    };
  }

  return {
    emoji: "🥹🥣",
    code: "needs_attention",
    tooltip: "Light or partial logging today — showing up counts, keep it gentle!",
  };
}

export function buildWeeklyReport(
  recentDays: DailyNutritionDTO[],
  targets: NutritionTargets,
  streak: NutritionStreakDTO
): WeeklyNutritionReport {
  const days: WeeklyDayReport[] = recentDays.map((day) => {
    const info = classifyDayEmoji(day, targets);
    const [y, m, d] = day.date.split("-").map(Number);
    const shortLabel = new Intl.DateTimeFormat("en-IN", {
      timeZone: "UTC",
      weekday: "short",
      day: "numeric",
    }).format(new Date(Date.UTC(y, m - 1, d)));

    return {
      date: day.date,
      shortLabel,
      calories: day.calories,
      proteinG: day.proteinG,
      carbsG: day.carbsG,
      fatG: day.fatG,
      fiberG: day.fiberG,
      waterMl: day.waterMl,
      entryCount: day.entryCount,
      ...info,
    };
  });

  const activeDays = recentDays.filter((d) => d.entryCount > 0 || d.waterMl > 0);
  const divisor = activeDays.length || 1;

  const avgCalories = Math.round(
    activeDays.reduce((s, d) => s + d.calories, 0) / divisor
  );
  const avgProteinG =
    Math.round((activeDays.reduce((s, d) => s + d.proteinG, 0) / divisor) * 10) / 10;
  const avgFiberG =
    Math.round((activeDays.reduce((s, d) => s + d.fiberG, 0) / divisor) * 10) / 10;
  const avgWaterMl = Math.round(
    activeDays.reduce((s, d) => s + d.waterMl, 0) / divisor
  );

  const balancedCount = days.filter((d) => d.code === "balanced").length;
  const highlights: string[] = [];
  if (activeDays.length === 0) {
    highlights.push(
      "No entries recorded in the last 7 days yet — start with one simple meal or glass of water."
    );
  } else {
    highlights.push(
      `You showed up to log on ${activeDays.length} of the last 7 days.`
    );
    if (balancedCount > 0) {
      highlights.push(
        `${balancedCount} balanced logged day${balancedCount === 1 ? "" : "s"} (🥦✨) this week.`
      );
    }
    if (avgWaterMl > 0) {
      highlights.push(
        `Average logged hydration on active days: ${(avgWaterMl / 1000).toFixed(2)} L.`
      );
    }
  }

  return {
    startDate: recentDays[0]?.date ?? "",
    endDate: recentDays[recentDays.length - 1]?.date ?? "",
    daysLogged: activeDays.length,
    avgCalories,
    avgProteinG,
    avgFiberG,
    avgWaterMl,
    streak,
    days,
    highlights,
  };
}

export function formatWeeklyReportCsv(report: WeeklyNutritionReport): string {
  const header = [
    "Date",
    "Calories (kcal)",
    "Protein (g)",
    "Carbs (g)",
    "Fat (g)",
    "Fiber (g)",
    "Water (ml)",
    "Entries",
    "Reflection",
  ].join(",");

  const rows = report.days.map((d) =>
    [
      d.date,
      d.calories,
      d.proteinG,
      d.carbsG,
      d.fatG,
      d.fiberG,
      d.waterMl,
      d.entryCount,
      `"${d.code}"`,
    ].join(",")
  );

  return [header, ...rows].join("\n");
}
