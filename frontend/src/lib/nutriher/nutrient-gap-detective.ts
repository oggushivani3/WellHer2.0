/**
 * Feature 3: Nutrient Gap Detective
 * Compares real logged nutrient totals against editable user targets.
 * Educational only — NEVER diagnoses medical nutrient deficiencies.
 */
import type { DailyNutritionDTO, NutritionTargets } from "@/types/nutrition";
import { safePercentage } from "@/lib/nutritech/calculations";

export interface NutrientGapItem {
  nutrient: string;
  current: number;
  target: number;
  unit: string;
  percentOfGuide: number;
  status: "on_track" | "room_to_add" | "no_data";
  message: string;
  foodIdeas: string[];
}

export function detectNutrientGaps(
  summary: DailyNutritionDTO,
  targets: NutritionTargets
): NutrientGapItem[] {
  const hasLogs = summary.entryCount > 0 || summary.waterMl > 0;

  const defs = [
    {
      nutrient: "Protein",
      current: summary.proteinG,
      target: targets.dailyProteinTargetG,
      unit: "g",
      foodIdeas: ["Moong dal chilla", "Paneer or tofu", "Boiled eggs", "Roasted chana", "Greek yogurt / curd"],
    },
    {
      nutrient: "Fiber",
      current: summary.fiberG,
      target: targets.dailyFiberTargetG,
      unit: "g",
      foodIdeas: ["Palak dal / rajma", "Oats porridge", "Chickpea salad", "Guava, apple, or berries"],
    },
    {
      nutrient: "Hydration",
      current: summary.waterMl,
      target: targets.dailyWaterTargetMl,
      unit: "ml",
      foodIdeas: ["Plain water", "Spiced buttermilk (chaas)", "Lemon mint water", "Light lentil soup"],
    },
    {
      nutrient: "Iron (logged approx.)",
      current: summary.ironMg,
      target: 18,
      unit: "mg",
      foodIdeas: ["Palak / methi dal + lemon", "Vegetable poha", "Rajma / roasted chana", "Dates or pumpkin seeds"],
    },
    {
      nutrient: "Calcium (logged approx.)",
      current: summary.calciumMg,
      target: 1000,
      unit: "mg",
      foodIdeas: ["Plain curd / milk", "Ragi (finger millet)", "Paneer or calcium-set tofu", "Sesame seeds & greens"],
    },
  ];

  return defs.map((d) => {
    const pct = safePercentage(d.current, d.target);
    if (!hasLogs) {
      return {
        ...d,
        percentOfGuide: 0,
        status: "no_data" as const,
        message: "Log a meal or water first so NutriHer can highlight patterns.",
      };
    }
    if (pct >= 75) {
      return {
        ...d,
        percentOfGuide: pct,
        status: "on_track" as const,
        message: `Tracking comfortably around ${pct}% of your daily guide.`,
      };
    }
    return {
      ...d,
      percentOfGuide: pct,
      status: "room_to_add" as const,
      message: `Currently at ${pct}% of your daily guide — easy additions below can help gently.`,
    };
  });
}
