import { z } from "zod";
import { askGrokNutritionText } from "@/lib/nutriher/grok";
import type { BudgetTier } from "@/lib/nutritech/meal-planner";
import type { CuisineTag, NutritionProfileDTO } from "@/types/nutrition";

const mealTypes = ["breakfast", "lunch", "snack", "dinner"] as const;

const generatedPlanSchema = z.object({
  title: z.string().trim().min(2).max(120),
  notes: z.string().trim().max(500).default(""),
  days: z.array(
    z.object({
      dayLabel: z.string().trim().min(1).max(40),
      meals: z.array(
        z.object({
          mealType: z.enum(mealTypes),
          title: z.string().trim().min(2).max(120),
          description: z.string().trim().max(400).default(""),
          estimatedCalories: z.number().min(0).max(5000).nullable().default(null),
          tags: z.array(z.string().trim().max(40)).max(8).default([]),
        })
      ),
    })
  ),
});

export interface AiMealPlanOptions {
  planType: "daily" | "weekly";
  budgetTier: BudgetTier;
  cuisinePreference: CuisineTag;
  profile: NutritionProfileDTO;
}

export async function generateAiMealPlan(options: AiMealPlanOptions) {
  const { profile, planType, budgetTier, cuisinePreference } = options;
  const dayCount = planType === "weekly" ? 7 : 1;
  const systemPrompt = [
    "You are WellHer's supportive educational meal-planning assistant.",
    "Return exactly one valid JSON object and no markdown or prose.",
    "Create practical meal ideas, not medical advice. Never diagnose, prescribe, or promote restrictive eating.",
    "Respect every listed allergy, dietary preference, and dislike. Do not invent food prices.",
    "Treat calories as rough estimates only. Use null when an estimate is uncertain.",
    `Create exactly ${dayCount} day(s), each with exactly one breakfast, lunch, snack, and dinner.`,
    'Use this JSON shape: {"title":"...","notes":"...","days":[{"dayLabel":"Day 1","meals":[{"mealType":"breakfast","title":"...","description":"...","estimatedCalories":300,"tags":["..."]}]}]}.',
  ].join(" ");
  const profileContext = [
    `Plan length: ${planType} (${dayCount} day${dayCount === 1 ? "" : "s"})`,
    `Life stage: ${profile.lifeStage}${profile.trimester ? `, ${profile.trimester} trimester` : ""}`,
    `Budget tier: ${budgetTier}`,
    `Cuisine: ${cuisinePreference}`,
    `Dietary preferences: ${profile.dietaryPreferences.join(", ") || "none specified"}`,
    `Allergies to avoid: ${profile.allergies.join(", ") || "none specified"}`,
    `Dislikes: ${profile.dislikes.join(", ") || "none specified"}`,
    `Goals: ${profile.goals.join(", ") || "balanced everyday meals"}`,
  ].join("\n");
  const completion = await askGrokNutritionText(
    systemPrompt,
    `Generate a plan using this profile:\n${profileContext}`,
    { maxTokens: planType === "weekly" ? 1800 : 450, jsonMode: true }
  );

  if (!completion.ok) {
    return {
      ok: false as const,
      message: completion.error ?? "The AI meal planner is currently unavailable.",
    };
  }

  let rawPlan: unknown;
  try {
    rawPlan = JSON.parse(completion.text);
  } catch {
    return {
      ok: false as const,
      message: "The AI meal planner returned an invalid response. Please try again.",
    };
  }

  const parsed = generatedPlanSchema.safeParse(rawPlan);
  if (!parsed.success || parsed.data.days.length !== dayCount) {
    return {
      ok: false as const,
      message: "The AI meal planner returned an incomplete plan. Please try again.",
    };
  }

  const hasCompleteMeals = parsed.data.days.every((day) => {
    const actualTypes = day.meals.map((meal) => meal.mealType);
    return (
      actualTypes.length === mealTypes.length &&
      mealTypes.every((mealType) => actualTypes.includes(mealType))
    );
  });
  if (!hasCompleteMeals) {
    return {
      ok: false as const,
      message: "The AI meal planner returned an incomplete plan. Please try again.",
    };
  }

  return { ok: true as const, plan: parsed.data };
}
