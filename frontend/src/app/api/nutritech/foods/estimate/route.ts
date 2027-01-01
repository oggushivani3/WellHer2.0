import { z } from "zod";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { askGrokNutritionText, isGrokConfigured } from "@/lib/nutriher/grok";
import type { CuisineTag, FoodCategory } from "@/types/nutrition";

const requestSchema = z.object({
  foodName: z.string().trim().min(2, "Enter at least 2 characters.").max(100),
  cuisineHint: z.enum(["All", "Indian", "International"]).optional(),
});

const VALID_CATEGORIES: FoodCategory[] = [
  "Grain & Cereal",
  "Dal & Legume",
  "Vegetable",
  "Fruit",
  "Dairy & Alternative",
  "Protein & Egg",
  "Nut & Seed",
  "Beverage",
  "Prepared Meal",
  "Snack",
];

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function toSafeNum(value: unknown, min: number, max: number, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n * 10) / 10));
}

export async function POST(request: Request) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    const rawBody = await request.json();
    const parsed = requestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return jsonError(
        parsed.error.issues[0]?.message ?? "Please enter a food name.",
        400
      );
    }

    if (!isGrokConfigured()) {
      return jsonError(
        "AI estimates are temporarily unavailable. You can still enter nutrition details manually.",
        503
      );
    }

    const { foodName, cuisineHint } = parsed.data;
    const systemPrompt = `You are a gentle educational nutrition estimator inside WellHer.
Estimate approximate nutrition for ONE typical serving of the requested food (IFCT / USDA style approximate reference).
Return ONLY valid JSON with no markdown fences and exact keys:
{
  "name": string,
  "category": one of ${JSON.stringify(VALID_CATEGORIES)},
  "cuisineTag": "Indian" | "International" | "Both",
  "servingLabel": string (e.g. "1 bowl", "1 medium piece", "1 katori"),
  "servingGrams": number (1 to 1000),
  "calories": number,
  "proteinG": number,
  "carbsG": number,
  "fatG": number,
  "fiberG": number
}
Never provide medical advice.`;

    const userPrompt = `Food: "${foodName}"${
      cuisineHint && cuisineHint !== "All" ? ` (cuisine hint: ${cuisineHint})` : ""
    }`;

    const ai = await askGrokNutritionText(systemPrompt, userPrompt);
    if (!ai.ok) {
      return jsonError(
        "Could not estimate nutrition right now. Please add it manually.",
        502
      );
    }

    const obj = extractJsonObject(ai.text);
    if (!obj) {
      return jsonError(
        "Could not read the AI estimate. Please enter the details manually.",
        502
      );
    }

    const rawCategory = String(obj.category ?? "Prepared Meal");
    const category: FoodCategory = VALID_CATEGORIES.includes(rawCategory as FoodCategory)
      ? (rawCategory as FoodCategory)
      : "Prepared Meal";

    const rawCuisine = String(obj.cuisineTag ?? cuisineHint ?? "Both");
    const cuisineTag: CuisineTag =
      rawCuisine === "Indian" || rawCuisine === "International" || rawCuisine === "Both"
        ? rawCuisine
        : "Both";

    return jsonSuccess(
      {
        estimate: {
          name: String(obj.name ?? foodName).trim().slice(0, 100),
          category,
          cuisineTag,
          servingLabel: String(obj.servingLabel ?? "1 serving").trim().slice(0, 60),
          servingGrams: Math.round(toSafeNum(obj.servingGrams, 5, 1000, 150)),
          calories: Math.round(toSafeNum(obj.calories, 0, 2500, 200)),
          proteinG: toSafeNum(obj.proteinG, 0, 150, 5),
          carbsG: toSafeNum(obj.carbsG, 0, 300, 25),
          fatG: toSafeNum(obj.fatG, 0, 150, 8),
          fiberG: toSafeNum(obj.fiberG, 0, 60, 2),
        },
        note: "Approximate AI estimate — review values before saving.",
      },
      "Approximate nutrition estimated"
    );
  } catch (error) {
    console.error("POST /api/nutritech/foods/estimate error:", error);
    return jsonError("Unable to estimate this food right now.", 500);
  }
}
