/**
 * Feature 8: Nutrition & Mood Connection
 * Connects READ-ONLY to WellHer's Mental Wellbeing domain (`mw_check_ins` & `mw_sleep_records`)
 * alongside NutriTech's `daily_nutrition` logs — zero duplicated mood forms!
 * Strictly educational, non-diagnostic food pairing ideas.
 */
import type { DailyNutritionDTO } from "@/types/nutrition";
import type { MoodType } from "@/types/mentalWellbeing";

export interface ConnectedMoodRecord {
  date: string;
  mood: MoodType;
  energyLevel: number;
  stressLevel: number;
}

export interface ConnectedSleepRecord {
  date: string;
  sleepHours: number;
  qualityScore: number;
}

export interface MoodPatternRow {
  date: string;
  mood: MoodType | null;
  energyLevel: number | null;
  stressLevel: number | null;
  sleepHours: number | null;
  calories: number;
  waterMl: number;
  proteinG: number;
}

export interface MoodFoodSuggestion {
  mood: MoodType;
  label: string;
  emoji: string;
  headline: string;
  why: string;
  hydrationTip: string;
  accent: string;
  foods: {
    name: string;
    portion: string;
    tag: string;
    image?: string;
  }[];
  avoidNote: string;
}

export const CONNECTED_MOOD_OPTIONS: { value: MoodType; label: string; emoji: string }[] = [
  { value: "happy", label: "Happy", emoji: "😊" },
  { value: "calm", label: "Calm", emoji: "🌿" },
  { value: "neutral", label: "Neutral", emoji: "🌤️" },
  { value: "sad", label: "Sad", emoji: "🤍" },
  { value: "stressed", label: "Stressed", emoji: "😮‍💨" },
  { value: "overwhelmed", label: "Overwhelmed", emoji: "🫧" },
  { value: "anxious", label: "Anxious", emoji: "💜" },
];

export const MOOD_FOOD_SUGGESTIONS: Record<MoodType, MoodFoodSuggestion> = {
  happy: {
    mood: "happy",
    label: "Happy",
    emoji: "😊",
    headline: "Keep bright energy steady & joyful",
    why: "Colorful fiber, steady protein, and hydration help maintain the pleasant mood and energy you're already feeling.",
    hydrationTip: "Enjoy chilled sattu sharbat or lemon-mint water.",
    accent: "from-[#d1fae5]/80 via-white to-[#fff9f5] border-[#a7f3d0]",
    foods: [
      { name: "Pesarattu with Ginger Chutney", portion: "1 large dosa", tag: "Plant protein", image: "/images/indian-food-pesarattu.jpg" },
      { name: "Sattu Sharbat with Mint", portion: "1 tall glass", tag: "Refreshing", image: "/images/indian-food-sattu.jpg" },
      { name: "Greek Yogurt & Fresh Berries", portion: "1 bowl", tag: "Gut-friendly" },
    ],
    avoidNote: "Celebrate with favorite foods freely—just keep water nearby!",
  },
  calm: {
    mood: "calm",
    label: "Calm",
    emoji: "🌿",
    headline: "Gentle, grounding nourishment",
    why: "Warm, balanced meals rich in complex carbs, fiber, and magnesium-rich foods help preserve a relaxed rhythm.",
    hydrationTip: "Sip warm water, gentle herbal infusion, or spiced buttermilk.",
    accent: "from-[#d1fae5]/75 via-white to-[#e9d5ff]/40 border-[#a7f3d0]",
    foods: [
      { name: "Steamed Idli & Vegetable Sambar", portion: "2 idlis + 1 katori", tag: "Light & fermented", image: "/images/indian-food-idli.jpg" },
      { name: "Cholar Dal & Veg Ghonto", portion: "1 katori each", tag: "Balanced fiber", image: "/images/indian-food-cholar-dal.jpg" },
      { name: "Oats Porridge with Banana & Seeds", portion: "1 warm bowl", tag: "Steady carbs" },
    ],
    avoidNote: "Enjoy meals slowly away from screens when you can.",
  },
  neutral: {
    mood: "neutral",
    label: "Neutral",
    emoji: "🌤️",
    headline: "Easy everyday balance",
    why: "On steady neutral days, pairing a protein anchor with colorful vegetables keeps afternoon dips gentle.",
    hydrationTip: "Aim for a glass of water before lunch and mid-afternoon.",
    accent: "from-[#e8f3fe]/85 via-white to-[#fff9f5] border-[#bedbf9]",
    foods: [
      { name: "Rajma Masala & Steamed Rice", portion: "1 katori each", tag: "Steady fuel", image: "/images/indian-food-rajma.jpg" },
      { name: "Kanda Poha with Peanuts & Lemon", portion: "1 bowl", tag: "Iron + Vit C", image: "/images/indian-food-poha-editorial.jpg" },
      { name: "Chickpea Vegetable Salad", portion: "1 bowl", tag: "High fiber" },
    ],
    avoidNote: "Keep simple snacks like roasted chana or fruit within reach.",
  },
  sad: {
    mood: "sad",
    label: "Sad",
    emoji: "🤍",
    headline: "Warm, comforting & kind meals",
    why: "Low days call for warmth, gentleness, and easy digestion—comforting complex carbs plus protein help without effort.",
    hydrationTip: "Try warm ginger-lemon water or soothing dal broth.",
    accent: "from-[#fce7f3]/85 via-white to-[#e9d5ff]/45 border-[#f9a8d4]",
    foods: [
      { name: "Moong Dal Khichdi & Plain Curd", portion: "1 warm bowl", tag: "Comfort & gentle", image: "/images/indian-food-khichdi.jpg" },
      { name: "Ragi Mudde & Greens Sambar", portion: "1 ball + katori", tag: "Calcium & warm", image: "/images/indian-food-ragi-mudde.jpg" },
      { name: "Banana & Warm Milk / Plant Milk", portion: "1 snack pairing", tag: "Soothing" },
    ],
    avoidNote: "No guilt about comfort food—just add a gentle glass of water or fruit alongside.",
  },
  stressed: {
    mood: "stressed",
    label: "Stressed",
    emoji: "😮‍💨",
    headline: "Steady blood sugar & magnesium-rich staples",
    why: "During busy or tense hours, skipping meals or relying only on caffeine can feel jittery. Regular protein, fiber, and greens help keep energy steadier.",
    hydrationTip: "Swap an extra afternoon coffee for water or cooling chaas.",
    accent: "from-[#ffd6c2]/75 via-white to-[#fce7f3]/45 border-[#f9bfa3]",
    foods: [
      { name: "Palak Dal & Whole-Wheat Roti", portion: "1 katori + 2 rotis", tag: "Leafy greens", image: "/images/indian-food-palak-dal-editorial.jpg" },
      { name: "Jowar Bhakri & Pitla", portion: "1 bhakri + katori", tag: "Grounding millet", image: "/images/indian-food-jowar-bhakri.jpg" },
      { name: "Handful of Almonds / Pumpkin Seeds", portion: "25–30 g", tag: "Quick crunch" },
    ],
    avoidNote: "Consider a short breathing pause in Mental Wellbeing alongside lunch.",
  },
  overwhelmed: {
    mood: "overwhelmed",
    label: "Overwhelmed",
    emoji: "🫧",
    headline: "Simple, low-effort one-bowl options",
    why: "When decision fatigue hits, the kindest meal is the easiest nourishing one—minimal chopping, soft textures, steady energy.",
    hydrationTip: "Keep one large water bottle nearby and take small sips.",
    accent: "from-[#e9d5ff]/80 via-white to-[#e8f3fe]/45 border-[#d8b4fe]",
    foods: [
      { name: "One-Pot Moong Dal Khichdi", portion: "1 bowl", tag: "Minimal effort", image: "/images/indian-food-khichdi.jpg" },
      { name: "Steamed Idli & Sambar", portion: "2 idlis + bowl", tag: "Quick & soft", image: "/images/indian-food-idli.jpg" },
      { name: "Roasted Chana & Fresh Fruit", portion: "1 handful + 1 fruit", tag: "Zero-cook snack" },
    ],
    avoidNote: "Simple counts! Eating something gentle beats skipping meals.",
  },
  anxious: {
    mood: "anxious",
    label: "Anxious",
    emoji: "💜",
    headline: "Gentle hydration & calm, steady fuel",
    why: "Dehydration and long gaps between meals can intensify jittery feelings. Soft, warm, low-caffeine meals with steady protein feel supportive.",
    hydrationTip: "Sip room-temperature water, buttermilk, or caffeine-free herbal tea.",
    accent: "from-[#e9d5ff]/85 via-white to-[#fce7f3]/45 border-[#d8b4fe]",
    foods: [
      { name: "Warm Oats Porridge with Banana", portion: "1 bowl", tag: "Gentle & steady" },
      { name: "Cholar Dal & Soft Veg Ghonto", portion: "1 katori each", tag: "Warm plant protein", image: "/images/indian-food-cholar-dal.jpg" },
      { name: "Plain Curd / Dahi & Soaked Almonds", portion: "1 small bowl", tag: "Cooling & calm" },
    ],
    avoidNote: "If anxious feelings feel persistent, consider checking in with a healthcare professional.",
  },
};

export function mergeConnectedWellbeingAndNutrition(
  nutritionDays: DailyNutritionDTO[],
  moodLogs: ConnectedMoodRecord[],
  sleepLogs: ConnectedSleepRecord[]
): MoodPatternRow[] {
  const moodMap = new Map(moodLogs.map((m) => [m.date, m]));
  const sleepMap = new Map(sleepLogs.map((s) => [s.date, s]));

  return nutritionDays.map((day) => {
    const m = moodMap.get(day.date);
    const s = sleepMap.get(day.date);
    return {
      date: day.date,
      mood: m?.mood ?? null,
      energyLevel: m?.energyLevel ?? null,
      stressLevel: m?.stressLevel ?? null,
      sleepHours: s ? Math.round((s.sleepHours || 0) * 10) / 10 : null,
      calories: day.calories,
      waterMl: day.waterMl,
      proteinG: day.proteinG,
    };
  });
}

export function buildMoodNutritionInsights(rows: MoodPatternRow[]): string[] {
  const withMood = rows.filter((r) => r.mood !== null);
  if (withMood.length < 2) {
    return [
      "Log your mood in Mental Wellbeing and meals/water in NutriTech on at least 2 days to see combined patterns appear automatically here.",
    ];
  }

  const insights: string[] = [];
  const highHydration = withMood.filter((r) => r.waterMl >= 1500 && r.energyLevel !== null);
  const lowHydration = withMood.filter((r) => r.waterMl < 1500 && r.energyLevel !== null);

  if (highHydration.length > 0 && lowHydration.length > 0) {
    const avgHigh =
      highHydration.reduce((s, r) => s + (r.energyLevel ?? 0), 0) / highHydration.length;
    const avgLow =
      lowHydration.reduce((s, r) => s + (r.energyLevel ?? 0), 0) / lowHydration.length;
    if (avgHigh > avgLow + 0.3) {
      insights.push(
        `On days with 1.5L+ water logged, your Mental Wellbeing energy averaged ${avgHigh.toFixed(1)}/5 vs ${avgLow.toFixed(1)}/5 on lighter hydration days.`
      );
    }
  }

  const proteinDays = withMood.filter((r) => r.proteinG >= 40).length;
  if (proteinDays > 0) {
    insights.push(
      `You paired 40g+ logged protein with ${proteinDays} of your ${withMood.length} Mental Wellbeing check-in day(s).`
    );
  }

  if (insights.length === 0) {
    insights.push(
      `Connected to ${withMood.length} recent Mental Wellbeing check-in(s) — keep logging meals and check-ins to reveal clearer weekly patterns.`
    );
  }

  return insights;
}
