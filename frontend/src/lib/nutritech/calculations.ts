import type { NutrientSnapshot, NutritionStreakDTO } from "@/types/nutrition";
import { addDaysToDateKey } from "./dates";

export function round1(value: number): number {
  return Math.round((Number.isFinite(value) ? value : 0) * 10) / 10;
}

export function emptyNutrientSnapshot(): NutrientSnapshot {
  return {
    calories: 0,
    proteinG: 0,
    carbsG: 0,
    fatG: 0,
    fiberG: 0,
    sugarG: 0,
    sodiumMg: 0,
    ironMg: 0,
    calciumMg: 0,
  };
}

export function scaleNutrientSnapshot(
  perServing: NutrientSnapshot,
  quantity: number
): NutrientSnapshot {
  const safeQty = Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
  return {
    calories: Math.round(perServing.calories * safeQty),
    proteinG: round1(perServing.proteinG * safeQty),
    carbsG: round1(perServing.carbsG * safeQty),
    fatG: round1(perServing.fatG * safeQty),
    fiberG: round1(perServing.fiberG * safeQty),
    sugarG: round1(perServing.sugarG * safeQty),
    sodiumMg: Math.round(perServing.sodiumMg * safeQty),
    ironMg: round1(perServing.ironMg * safeQty),
    calciumMg: Math.round(perServing.calciumMg * safeQty),
  };
}

export function aggregateNutrientSnapshots(
  snapshots: NutrientSnapshot[]
): NutrientSnapshot {
  const total = emptyNutrientSnapshot();
  for (const s of snapshots) {
    total.calories += s.calories || 0;
    total.proteinG += s.proteinG || 0;
    total.carbsG += s.carbsG || 0;
    total.fatG += s.fatG || 0;
    total.fiberG += s.fiberG || 0;
    total.sugarG += s.sugarG || 0;
    total.sodiumMg += s.sodiumMg || 0;
    total.ironMg += s.ironMg || 0;
    total.calciumMg += s.calciumMg || 0;
  }

  return {
    calories: Math.round(total.calories),
    proteinG: round1(total.proteinG),
    carbsG: round1(total.carbsG),
    fatG: round1(total.fatG),
    fiberG: round1(total.fiberG),
    sugarG: round1(total.sugarG),
    sodiumMg: Math.round(total.sodiumMg),
    ironMg: round1(total.ironMg),
    calciumMg: Math.round(total.calciumMg),
  };
}

export function safePercentage(current: number, target: number): number {
  if (!Number.isFinite(current) || !Number.isFinite(target) || target <= 0) {
    return 0;
  }
  return Math.max(0, Math.round((current / target) * 100));
}

/**
 * Computes consistent logging streak from deduplicated YYYY-MM-DD local dates.
 * Counts consistency (showing up to log), never calorie perfection.
 */
export function computeStreakStats(
  rawDates: string[],
  todayDateKey: string
): NutritionStreakDTO {
  const uniqueSorted = Array.from(new Set(rawDates)).sort();
  if (uniqueSorted.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastLoggedDate: null,
      completedDates: [],
    };
  }

  let longestStreak = 1;
  let running = 1;
  for (let i = 1; i < uniqueSorted.length; i++) {
    if (addDaysToDateKey(uniqueSorted[i - 1], 1) === uniqueSorted[i]) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 1;
    }
  }

  const dateSet = new Set(uniqueSorted);
  const yesterday = addDaysToDateKey(todayDateKey, -1);
  let anchor: string | null = null;
  if (dateSet.has(todayDateKey)) {
    anchor = todayDateKey;
  } else if (dateSet.has(yesterday)) {
    anchor = yesterday;
  }

  let currentStreak = 0;
  if (anchor) {
    let cursor = anchor;
    while (dateSet.has(cursor)) {
      currentStreak += 1;
      cursor = addDaysToDateKey(cursor, -1);
    }
  }

  return {
    currentStreak,
    longestStreak,
    lastLoggedDate: uniqueSorted[uniqueSorted.length - 1],
    completedDates: uniqueSorted.slice(-90),
  };
}
