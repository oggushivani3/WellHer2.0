import type { LifeStage, NutritionProfileDTO } from "@/types/nutrition";
import { DEFAULT_NUTRITION_TARGETS } from "@/types/nutrition";

export interface LifeStageInfo {
  stage: LifeStage;
  ageRangeLabel: string;
  tagline: string;
  summary: string;
  image: string;
  imageAlt: string;
  keyNutrients: string[];
  indianExamples: string[];
  internationalExamples: string[];
  gentleTip: string;
}

export const LIFE_STAGES: LifeStage[] = [
  "Childhood",
  "Adolescence",
  "Adulthood",
  "Pregnancy",
  "Breastfeeding",
  "Older adulthood",
];

/**
 * Suggests a general age-based life stage ONLY from date of birth.
 * NEVER infers Pregnancy or Breastfeeding from age alone — the user must
 * explicitly choose and confirm their life stage.
 */
export function suggestLifeStageFromDob(
  dateOfBirth?: Date | string | null,
  now: Date = new Date()
): { suggestedStage: LifeStage | null; ageYears: number | null } {
  if (!dateOfBirth) {
    return { suggestedStage: null, ageYears: null };
  }
  const dob = typeof dateOfBirth === "string" ? new Date(dateOfBirth) : dateOfBirth;
  if (Number.isNaN(dob.getTime()) || dob > now) {
    return { suggestedStage: null, ageYears: null };
  }

  let age = now.getUTCFullYear() - dob.getUTCFullYear();
  const monthDiff = now.getUTCMonth() - dob.getUTCMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && now.getUTCDate() < dob.getUTCDate())
  ) {
    age -= 1;
  }

  if (age < 0 || age > 120) {
    return { suggestedStage: null, ageYears: null };
  }

  if (age < 13) return { suggestedStage: "Childhood", ageYears: age };
  if (age < 18) return { suggestedStage: "Adolescence", ageYears: age };
  if (age < 60) return { suggestedStage: "Adulthood", ageYears: age };
  return { suggestedStage: "Older adulthood", ageYears: age };
}

export const LIFE_STAGE_GUIDES: Record<LifeStage, LifeStageInfo> = {
  Childhood: {
    stage: "Childhood",
    ageRangeLabel: "Ages under 13",
    tagline: "Steady growth, playful energy & healthy habits",
    summary:
      "Growing bodies thrive on regular meals, colourful fruits and vegetables, calcium-rich foods, and gentle encouragement around variety—with parent or guardian guidance.",
    image: "/images/nutritech-stage-childhood.svg",
    imageAlt: "Illustrated smiling young girl representing Childhood",
    keyNutrients: ["Calcium & Vitamin D", "Iron", "Protein", "Whole-food Fiber"],
    indianExamples: [
      "Idli with mild sambar & curd",
      "Ragi dosa or moong dal chilla",
      "Khichdi with ghee & soft veggies",
      "Roasted chana, banana & milk",
    ],
    internationalExamples: [
      "Oats porridge with berries & milk",
      "Whole-wheat peanut butter toast",
      "Scrambled eggs with soft veggie wraps",
      "Greek yogurt with apple slices",
    ],
    gentleTip:
      "For childhood profiles, a parent or guardian should review food choices, allergies, and growth questions with a pediatrician.",
  },
  Adolescence: {
    stage: "Adolescence",
    ageRangeLabel: "Ages 13–17",
    tagline: "Supporting growth spurts, focus & menstrual health",
    summary:
      "During adolescence, steady meals with iron, calcium, protein, and complex carbohydrates support energy, concentration, bone strength, and developing menstrual cycles.",
    image: "/images/nutritech-stage-adolescence.jpg",
    imageAlt: "Illustrated teenage girl representing Adolescence",
    keyNutrients: ["Iron + Vitamin C", "Calcium", "Protein", "Complex Carbs"],
    indianExamples: [
      "Vegetable poha with peanuts & lemon",
      "Palak dal with whole-wheat roti",
      "Paneer bhurji roll or boiled eggs",
      "Sprouted moong salad & buttermilk",
    ],
    internationalExamples: [
      "Overnight oats with chia & berries",
      "Chickpea veggie grain bowl",
      "Whole-grain toast with eggs & spinach",
      "Smoothie with yogurt, banana & nuts",
    ],
    gentleTip:
      "Avoid skipping meals or restrictive dieting—consistent nourishment fuels both school focus and physical growth.",
  },
  Adulthood: {
    stage: "Adulthood",
    ageRangeLabel: "Ages 18–59",
    tagline: "Balanced energy, resilience & long-term wellbeing",
    summary:
      "Consistent protein, fibre-rich vegetables, iron, healthy fats, and steady hydration help maintain stable energy, hormone balance, and metabolic health through busy days.",
    image: "/images/nutritech-stage-adulthood.jpg",
    imageAlt: "Illustrated smiling woman representing Adulthood",
    keyNutrients: ["Protein", "Fibre", "Iron & Folate", "Healthy Fats & Calcium"],
    indianExamples: [
      "Dal tadka, sabzi, 2 rotis & curd",
      "Moong dal chilla with mint chutney",
      "Rajma with steamed rice & salad",
      "Handful of almonds & seasonal fruit",
    ],
    internationalExamples: [
      "Avocado & egg whole-wheat toast",
      "Mediterranean chickpea salad bowl",
      "Grilled chicken or tofu stir-fry",
      "Greek yogurt with nuts & berries",
    ],
    gentleTip:
      "Think in terms of adding nourishment (colour, protein, water) rather than cutting out favorite foods.",
  },
  Pregnancy: {
    stage: "Pregnancy",
    ageRangeLabel: "Confirmed by you",
    tagline: "Gentle trimester-aware nourishment",
    summary:
      "Nutrition needs change across the first, second, and third trimesters. Folate, iron, calcium, iodine, omega-3s, protein, and hydration are key areas to discuss with your prenatal care provider.",
    image: "/images/nutritech-stage-pregnancy.svg",
    imageAlt: "Illustrated expectant mother representing Pregnancy",
    keyNutrients: ["Folate", "Iron", "Calcium", "Protein & Hydration"],
    indianExamples: [
      "Palak dal or moong khichdi with curd",
      "Pasteurized paneer or well-cooked eggs",
      "Ragi malt, roasted chana & citrus fruit",
      "Vegetable upma & coconut water / chaas",
    ],
    internationalExamples: [
      "Fortified oats with berries & walnuts",
      "Well-cooked lentil & spinach soup",
      "Whole-grain toast with pasteurized cheese",
      "Greek yogurt with chia seeds & pear",
    ],
    gentleTip:
      "Always follow food-safety guidance and your doctor/midwife's personalized prenatal supplement advice—WellHer is educational only.",
  },
  Breastfeeding: {
    stage: "Breastfeeding",
    ageRangeLabel: "Confirmed by you",
    tagline: "Hydration, energy & soothing postpartum meals",
    summary:
      "Postpartum and breastfeeding days benefit from warm, easy-to-digest, nutrient-dense meals, steady protein, calcium, iron, and keeping water within easy reach during feeds.",
    image: "/images/nutritech-stage-breastfeeding.svg",
    imageAlt: "Illustrated mother cradling baby representing Breastfeeding",
    keyNutrients: ["Extra Hydration", "Protein", "Calcium & Iron", "Warm Complex Carbs"],
    indianExamples: [
      "Moong dal khichdi with soft veggies",
      "Oats or ragi porridge with milk & almonds",
      "Dal, palak, roti & homemade curd",
      "Spiced buttermilk & seasonal fruit",
    ],
    internationalExamples: [
      "Warm oatmeal with nut butter & banana",
      "Lentil vegetable stew with whole bread",
      "Egg & avocado whole-wheat wrap",
      "Herbal hydration & yogurt parfait",
    ],
    gentleTip:
      "Keep quick one-handed snacks and a refillable water bottle nearby rather than worrying about complicated recipes.",
  },
  "Older adulthood": {
    stage: "Older adulthood",
    ageRangeLabel: "Ages 60+",
    tagline: "Muscle strength, bone health & easy digestion",
    summary:
      "As we age, prioritizing gentle protein at each meal, calcium, Vitamin D, fibre, B12 discussions with a clinician, and regular sips of water supports mobility and vitality.",
    image: "/images/nutritech-stage-older-adulthood.jpg",
    imageAlt: "Illustrated graceful older woman representing Older adulthood",
    keyNutrients: ["Protein (spread across meals)", "Calcium & Vit D", "Fibre", "Hydration"],
    indianExamples: [
      "Soft idli with vegetable sambar",
      "Moong dal khichdi & plain curd",
      "Light dal soup with phulka & greens",
      "Stewed apple, papaya & soaked almonds",
    ],
    internationalExamples: [
      "Warm oats with milk & soft berries",
      "Soft scrambled eggs on whole-grain toast",
      "Creamy lentil & carrot soup",
      "Greek yogurt with soft fruit",
    ],
    gentleTip:
      "Thirst cues can feel gentler with age—small, regular glasses of water or warm broth throughout the day help comfortably.",
  },
};

export const DIETARY_PREFERENCE_OPTIONS = [
  "Vegetarian",
  "Vegan",
  "Eggetarian",
  "Non-vegetarian",
  "Gluten-free",
  "Dairy-free",
  "Low-sodium",
  "High-fiber focus",
];

export const COMMON_ALLERGY_OPTIONS = [
  "Peanuts",
  "Tree nuts",
  "Dairy",
  "Gluten / Wheat",
  "Eggs",
  "Soy",
  "Sesame",
  "Shellfish",
];

export const WELLNESS_GOAL_OPTIONS = [
  "Steady daily energy",
  "More veggies & fiber",
  "Regular meal rhythm",
  "Better hydration",
  "Budget-friendly cooking",
  "Gentle iron & calcium focus",
];

export function getPreviewNutritionProfile(): NutritionProfileDTO {
  return {
    id: "preview",
    lifeStage: "Adulthood",
    lifeStageConfirmed: false,
    trimester: null,
    dietaryPreferences: ["Vegetarian"],
    allergies: [],
    dislikes: [],
    goals: ["Steady daily energy", "Better hydration"],
    cuisinePreference: "Both",
    parentGuardianNote: "",
    ...DEFAULT_NUTRITION_TARGETS,
    updatedAt: new Date().toISOString(),
  };
}
