/**
 * Feature 5: Personalized AI Nutrition Companion
 * Supports 3 clearly separated interactions: Ask AI, Generate meal plan, Modify my meal.
 */
import { askGrokNutritionText, isGrokConfigured } from "./grok";
import type { NutritionProfileDTO } from "@/types/nutrition";
import { LIFE_STAGE_GUIDES } from "@/lib/nutritech/life-stage";

export type CompanionMode = "ask" | "generate_plan" | "modify_meal";

export interface CompanionResult {
  reply: string;
  provider: "grok" | "fallback";
  grokConfigured: boolean;
  disclaimer: string;
}

export async function runNutritionCompanion(params: {
  mode: CompanionMode;
  prompt: string;
  profile: NutritionProfileDTO;
  recentCaloriesAvg?: number;
  recentWaterAvgMl?: number;
}): Promise<CompanionResult> {
  const { mode, prompt, profile, recentCaloriesAvg = 0, recentWaterAvgMl = 0 } = params;
  const configured = isGrokConfigured();

  const contextSummary = [
    `Life stage: ${profile.lifeStage}${profile.trimester ? ` (${profile.trimester} trimester)` : ""}`,
    `Cuisine: ${profile.cuisinePreference}`,
    `Dietary preferences: ${profile.dietaryPreferences.join(", ") || "None specified"}`,
    `Allergies to avoid: ${profile.allergies.join(", ") || "None specified"}`,
    `Dislikes: ${profile.dislikes.join(", ") || "None specified"}`,
    `Goals: ${profile.goals.join(", ") || "General balanced wellbeing"}`,
    recentCaloriesAvg > 0 ? `Recent logged avg calories: ~${recentCaloriesAvg} kcal/day` : "No recent logged meals yet",
    recentWaterAvgMl > 0 ? `Recent logged avg water: ~${recentWaterAvgMl} ml/day` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  const modeInstruction =
    mode === "generate_plan"
      ? "Provide a concise, practical, realistic 1-day meal plan (Breakfast, Lunch, Snack, Dinner) matching the user's context. Do not invent market prices."
      : mode === "modify_meal"
      ? "Suggest 2–3 gentle, practical swaps or additions to make the user's meal more balanced without shaming or restricting foods."
      : "Answer the user's nutrition question warmly, clearly, and practically in short bullet points.";

  if (configured) {
    const result = await askGrokNutritionText(
      `You are NutriHer, a warm, supportive, educational women's nutrition companion inside WellHer. ${modeInstruction} Never diagnose or treat medical conditions, never promote restrictive eating, and encourage speaking with a doctor/dietitian for medical concerns.`,
      `User profile context: ${contextSummary}\n\nRequest: ${prompt}`
    );

    if (result.ok) {
      return {
        reply: result.text,
        provider: "grok",
        grokConfigured: true,
        disclaimer:
          "AI-generated educational guidance — verify allergies, portions, and medical needs with a qualified professional.",
      };
    }
  }

  // Honest, helpful profile-aware offline fallback
  const guide = LIFE_STAGE_GUIDES[profile.lifeStage];
  const allergyNote =
    profile.allergies.length > 0
      ? `\n- Allergy reminder: avoiding ${profile.allergies.join(", ")}.`
      : "";

  const reply =
    mode === "generate_plan"
      ? `Here is a sample ${profile.lifeStage} day using NutriHer's built-in templates (add XAI_API_KEY in frontend/.env.local to unlock live Grok AI):\n\n- **Breakfast:** ${guide.indianExamples[0]} or ${guide.internationalExamples[0]}\n- **Lunch:** ${guide.indianExamples[1]} or ${guide.internationalExamples[1]}\n- **Snack:** ${guide.indianExamples[3]} or ${guide.internationalExamples[3]}\n- **Dinner:** ${guide.indianExamples[2]} or ${guide.internationalExamples[2]}${allergyNote}\n\nTip: Visit **Smart Budget Meal Planner** to generate full 7-day customizable plans!`
      : mode === "modify_meal"
      ? `Here are gentle ways to boost your meal ("${prompt.slice(0, 80)}"):\n\n- Add a **protein anchor** (dal, curd, paneer/tofu, boiled egg, or roasted chana).\n- Add **colour & fiber** (spinach, cucumber-tomato salad, or seasonal fruit).\n- Add a squeeze of **lemon** alongside iron-rich plant foods for better absorption.${allergyNote}\n\n*(Built-in guide — configure XAI_API_KEY for live Grok AI responses.)*`
      : `For **${profile.lifeStage}**, great everyday priorities are **${guide.keyNutrients.join(", ")}**.\n\n- Try Indian staples like ${guide.indianExamples[0]} or ${guide.indianExamples[1]}.\n- Or international options like ${guide.internationalExamples[0]} or ${guide.internationalExamples[1]}.${allergyNote}\n- ${guide.gentleTip}\n\n*(Running with built-in guidance — add XAI_API_KEY in frontend/.env.local to enable live Grok AI chat.)*`;

  return {
    reply,
    provider: "fallback",
    grokConfigured: configured,
    disclaimer:
      "Educational wellness guidance only — not medical advice or diagnosis.",
  };
}
