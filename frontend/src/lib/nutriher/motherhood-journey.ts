/**
 * Feature 7: Motherhood Nutrition Journey
 * Separate educational guides for Trimesters 1–3, Postpartum Recovery, and Breastfeeding.
 * Never diagnoses or prescribes supplements.
 */

export type MotherhoodPhaseId =
  | "trimester-1"
  | "trimester-2"
  | "trimester-3"
  | "postpartum"
  | "breastfeeding";

export interface MotherhoodPhaseGuide {
  id: MotherhoodPhaseId;
  title: string;
  subtitle: string;
  focusNutrients: string[];
  indianMeals: string[];
  internationalMeals: string[];
  comfortTips: string[];
  safetyNote: string;
}

export const MOTHERHOOD_PHASES: MotherhoodPhaseGuide[] = [
  {
    id: "trimester-1",
    title: "1st Trimester",
    subtitle: "Weeks 1–12 · Gentle, steady nourishment",
    focusNutrients: ["Folate", "Vitamin B6", "Iron", "Small frequent hydration"],
    indianMeals: [
      "Plain idli with light dal sambar",
      "Lemon poha or mild moong khichdi",
      "Dry roasted chana & citrus fruit",
    ],
    internationalMeals: [
      "Dry whole-grain toast with nut butter",
      "Warm fortified oats with banana",
      "Ginger-infused water & yogurt bowl",
    ],
    comfortTips: [
      "If nausea appears, try smaller, simpler snacks every 2–3 hours rather than large heavy meals.",
      "Sip cool water, lemon water, or light broth steadily through the day.",
    ],
    safetyNote:
      "Discuss prenatal folic acid and iron supplements directly with your OB-GYN or midwife.",
  },
  {
    id: "trimester-2",
    title: "2nd Trimester",
    subtitle: "Weeks 13–26 · Building energy & iron stores",
    focusNutrients: ["Iron + Vitamin C", "Calcium & Vitamin D", "Protein", "Omega-3 fats"],
    indianMeals: [
      "Palak dal, 2 rotis & squeezed lemon",
      "Pasteurized paneer bhurji & salad",
      "Ragi malt, curd & soaked almonds",
    ],
    internationalMeals: [
      "Spinach & lentil soup with whole bread",
      "Greek yogurt with berries & chia/flax seeds",
      "Well-cooked egg & avocado wrap",
    ],
    comfortTips: [
      "Pair plant-iron foods (dal, greens, poha) with Vitamin C (lemon, guava, tomato) to assist absorption.",
      "Keep protein-rich snacks handy for returning midday appetite.",
    ],
    safetyNote:
      "Ensure all eggs, meats, and dairy are thoroughly cooked or pasteurized for food safety.",
  },
  {
    id: "trimester-3",
    title: "3rd Trimester",
    subtitle: "Weeks 27–40 · Comfort, fiber & calcium",
    focusNutrients: ["Calcium", "Gentle Fiber", "Protein", "Consistent Hydration"],
    indianMeals: [
      "Soft moong dal khichdi with ghee & veggies",
      "Dalia (broken wheat) porridge with milk",
      "Buttermilk (chaas) & steamed fruit/papaya (ripe)",
    ],
    internationalMeals: [
      "Oatmeal with soft pear & pumpkin seeds",
      "Warm bean & vegetable stew",
      "Whole-grain crackers with pasteurized cheese",
    ],
    comfortTips: [
      "Smaller, spaced-out meals can feel more comfortable if fullness or heartburn shows up.",
      "High-fiber foods + steady water support gentle digestion.",
    ],
    safetyNote:
      "Ask your prenatal care team before using herbal teas, supplements, or restricting any food group.",
  },
  {
    id: "postpartum",
    title: "Postpartum Recovery",
    subtitle: "First weeks & months · Healing & warmth",
    focusNutrients: ["Warm Easy-to-Digest Protein", "Iron", "Fiber", "Restorative Hydration"],
    indianMeals: [
      "Soft moong khichdi with ajwain/cumin",
      "Warm dal soup with soft phulka & cooked greens",
      "Stewed apple, milk & handful of nuts/seeds",
    ],
    internationalMeals: [
      "Warm lentil carrot soup & toast",
      "Soft scrambled eggs with spinach",
      "Oat porridge with nut butter & berries",
    ],
    comfortTips: [
      "Prioritize warm, comforting, low-effort meals that family or batch-cooking can simplify.",
      "Avoid rushing into restrictive dieting—your body is actively healing and adjusting.",
    ],
    safetyNote:
      "Check in with your clinician if you feel persistent exhaustion, dizziness, or emotional overwhelm.",
  },
  {
    id: "breastfeeding",
    title: "Breastfeeding",
    subtitle: "Supporting hydration, energy & easy snacks",
    focusNutrients: ["Extra Fluids", "Protein", "Calcium", "Iodine & B12 (clinician-guided)"],
    indianMeals: [
      "Oats or ragi porridge with milk & almonds",
      "Rajma/chana/dal with rice & homemade curd",
      "Spiced buttermilk, roasted chana & fruit",
    ],
    internationalMeals: [
      "Overnight oats with chia & yogurt",
      "Hummus, whole-wheat pita & veggie sticks",
      "One-handed banana & peanut-butter toast",
    ],
    comfortTips: [
      "Keep a large refillable water bottle and simple snack plate right where you nurse.",
      "Eat in response to genuine hunger—energy needs are naturally higher while breastfeeding.",
    ],
    safetyNote:
      "For medication, caffeine limits, or baby food-sensitivity concerns, consult your pediatrician or lactation specialist.",
  },
];
