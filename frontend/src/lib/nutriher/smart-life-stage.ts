/**
 * Feature 1: Smart Life-Stage Personalization
 * Re-exports and enriches WellHer's life-stage guidance with profile-aware focus tips.
 */
export {
  LIFE_STAGES,
  LIFE_STAGE_GUIDES,
  DIETARY_PREFERENCE_OPTIONS,
  COMMON_ALLERGY_OPTIONS,
  WELLNESS_GOAL_OPTIONS,
  suggestLifeStageFromDob,
  getPreviewNutritionProfile,
  type LifeStageInfo,
} from "@/lib/nutritech/life-stage";

import type { NutritionProfileDTO } from "@/types/nutrition";
import { LIFE_STAGE_GUIDES } from "@/lib/nutritech/life-stage";

export function buildPersonalizedHighlight(profile: NutritionProfileDTO): {
  headline: string;
  actionSteps: string[];
} {
  const guide = LIFE_STAGE_GUIDES[profile.lifeStage];
  const steps: string[] = [
    `Focus gently on ${guide.keyNutrients.slice(0, 2).join(" & ")}.`,
  ];

  if (profile.dietaryPreferences.length > 0) {
    steps.push(
      `Meal ideas filtered for: ${profile.dietaryPreferences.join(", ")}.`
    );
  }
  if (profile.allergies.length > 0) {
    steps.push(`Excluding flagged allergens: ${profile.allergies.join(", ")}.`);
  }
  if (profile.lifeStage === "Pregnancy" && profile.trimester) {
    steps.push(
      `Pregnancy profile set to ${profile.trimester} trimester — discuss personalized supplements with your doctor.`
    );
  }
  if (profile.lifeStage === "Childhood") {
    steps.push("Parent/guardian supervision is encouraged for all nutrition plans.");
  }

  return {
    headline: `${profile.lifeStage} · ${guide.tagline}`,
    actionSteps: steps,
  };
}
