/**
 * Unified keyword-based search index for WellHer.
 * Indexes nutrients, Indian foods, symptoms, yoga poses, reproductive stages,
 * and mental wellness topics across NutriTech, FemTech, and Mental Wellbeing.
 */

export type SearchModule = "NutriTech" | "FemTech" | "Mental Wellbeing";

export interface WellHerSearchEntry {
  id: string;
  title: string;
  summary: string;
  module: SearchModule;
  category:
    | "Nutrients"
    | "Indian Foods"
    | "Symptoms"
    | "Yoga & Breathing"
    | "Reproductive Stages"
    | "Mental Wellness";
  href: string;
  keywords: readonly string[];
}

export const POPULAR_SEARCH_KEYWORDS = [
  "Iron",
  "Protein",
  "Periods",
  "Stress",
  "Yoga",
  "Pregnancy",
] as const;

export const WELLHER_SEARCH_INDEX: readonly WellHerSearchEntry[] = [
  // --- NUTRIENTS & DEFICIENCIES ---
  {
    id: "nutrient-iron",
    title: "Iron-Rich Foods & Anaemia Education",
    summary:
      "Spot low iron patterns and pair palak, dal, poha, and roasted chana with Vitamin C.",
    module: "NutriTech",
    category: "Nutrients",
    href: "/nutriher/nutrient-gap-detective",
    keywords: [
      "iron",
      "anaemia",
      "anemia",
      "haemoglobin",
      "hemoglobin",
      "ferritin",
      "fatigue",
      "tired",
      "weakness",
      "low energy",
      "spinach",
      "palak",
      "poha",
      "chana",
      "dal",
      "lentils",
      "jaggery",
      "vitamin c",
      "lemon",
      "deficiency",
      "nutrients",
      "period",
      "periods",
    ],
  },
  {
    id: "nutrient-protein",
    title: "Protein-Rich Indian Foods & Everyday Swaps",
    summary:
      "Build meals around dal, rajma, roasted chana, paneer, tofu, curd, eggs, and pesarattu.",
    module: "NutriTech",
    category: "Nutrients",
    href: "/nutriher/indian-food-intelligence",
    keywords: [
      "protein",
      "high protein",
      "vegetarian protein",
      "plant protein",
      "indian foods",
      "dal",
      "rajma",
      "chana",
      "chickpea",
      "paneer",
      "tofu",
      "egg",
      "eggs",
      "curd",
      "dahi",
      "yogurt",
      "pesarattu",
      "moong",
      "sattu",
      "strength",
      "muscle",
      "macro",
      "macros",
    ],
  },
  {
    id: "nutrient-calcium",
    title: "Calcium, Vitamin D & Bone Support",
    summary:
      "Everyday food sources like ragi, curd, milk, fortified plant milk, and leafy greens.",
    module: "NutriTech",
    category: "Nutrients",
    href: "/nutriher/knowledge-hub",
    keywords: [
      "calcium",
      "vitamin d",
      "bone",
      "bones",
      "ragi",
      "milk",
      "curd",
      "dairy",
      "menopause",
      "older adulthood",
      "myths",
      "facts",
      "nutrients",
    ],
  },
  {
    id: "nutrient-folate-b12",
    title: "Folate, Vitamin B12 & Omega-3 Essentials",
    summary:
      "Key women's nutrients supporting energy, brain clarity, and healthy life chapters.",
    module: "NutriTech",
    category: "Nutrients",
    href: "/nutriher/knowledge-hub",
    keywords: [
      "folate",
      "folic acid",
      "b12",
      "vitamin b12",
      "omega",
      "omega-3",
      "flaxseed",
      "walnuts",
      "chia",
      "pregnancy",
      "prenatal",
      "energy",
      "brain",
      "anaemia",
      "anemia",
      "deficiency",
    ],
  },
  {
    id: "nutrient-hydration",
    title: "Daily Hydration & Water Tracker",
    summary:
      "Track glasses of water, cooling buttermilk (chaas), and daily hydration guides.",
    module: "NutriTech",
    category: "Nutrients",
    href: "/nutritech/tracker",
    keywords: [
      "water",
      "hydration",
      "hydrate",
      "dehydration",
      "headache",
      "fatigue",
      "buttermilk",
      "chaas",
      "sattu",
      "electrolytes",
      "tracker",
      "targets",
      "calories",
    ],
  },

  // --- INDIAN FOODS & NUTRITION TOOLS ---
  {
    id: "indian-foods-hub",
    title: "Indian Food Intelligence & Regional Portions",
    summary:
      "Nutrition guides for palak dal, poha, idli-sambar, ragi mudde, jowar bhakri, rajma, and khichdi.",
    module: "NutriTech",
    category: "Indian Foods",
    href: "/nutriher/indian-food-intelligence",
    keywords: [
      "indian",
      "indian foods",
      "regional",
      "palak dal",
      "kanda poha",
      "poha",
      "idli",
      "sambar",
      "ragi",
      "ragi mudde",
      "jowar",
      "bhakri",
      "pitla",
      "rajma",
      "khichdi",
      "moong",
      "pesarattu",
      "sattu",
      "cholar dal",
      "katori",
      "roti",
      "iron",
      "protein",
      "fiber",
    ],
  },
  {
    id: "food-diary",
    title: "Food Diary & Daily Meal Logger",
    summary:
      "Log breakfast, lunch, snack, and dinner with approximate calorie and macro totals.",
    module: "NutriTech",
    category: "Indian Foods",
    href: "/nutritech/diary",
    keywords: [
      "food diary",
      "log meal",
      "calories",
      "protein",
      "carbs",
      "fats",
      "fiber",
      "breakfast",
      "lunch",
      "dinner",
      "snack",
      "indian foods",
      "tracker",
    ],
  },
  {
    id: "meal-planner",
    title: "Smart Meal Planner, Pantry Matcher & Swaps",
    summary:
      "Daily & weekly budget-friendly meal plans, visual pantry recipes, and category swaps.",
    module: "NutriTech",
    category: "Indian Foods",
    href: "/nutritech/meal-planner",
    keywords: [
      "meal plan",
      "meal planner",
      "budget",
      "affordable",
      "pantry",
      "ingredients",
      "substitution",
      "swaps",
      "protein",
      "iron",
      "oats",
      "roasted chana",
      "idli",
      "khichdi",
      "palak dal",
      "indian foods",
      "recipes",
    ],
  },
  {
    id: "ai-food-scanner",
    title: "AI Food Scanner (Meal Photo Estimator)",
    summary:
      "Upload a meal photograph to estimate nutrients and confirm before logging.",
    module: "NutriTech",
    category: "Indian Foods",
    href: "/nutriher/ai-food-scanner",
    keywords: [
      "scanner",
      "photo",
      "camera",
      "image",
      "meal estimate",
      "ai food scanner",
      "calories",
      "protein",
      "macros",
    ],
  },
  {
    id: "nutrition-mood",
    title: "Nutrition & Mood Food Pairings",
    summary:
      "Connected to Mental Wellbeing to suggest gentle foods matching how you feel.",
    module: "NutriTech",
    category: "Mental Wellness",
    href: "/nutriher/nutrition-mood-connection",
    keywords: [
      "mood",
      "food and mood",
      "stress",
      "anxious",
      "anxiety",
      "sad",
      "calm",
      "energy",
      "sleep",
      "overwhelmed",
      "magnesium",
      "serotonin",
    ],
  },
  {
    id: "weekly-nutrition-report",
    title: "Nutrition Tracker (Daily, Weekly & Monthly)",
    summary:
      "Hydration & targets, 7-day trend charts, emoji reflections, 30-day calendar, and CSV export.",
    module: "NutriTech",
    category: "Nutrients",
    href: "/nutritech/tracker?tab=weekly",
    keywords: [
      "report",
      "weekly",
      "charts",
      "history",
      "streaks",
      "calendar",
      "csv",
      "export",
      "progress",
      "calories",
      "water",
    ],
  },
  {
    id: "waste-reduction",
    title: "Food Waste Reduction Recipes",
    summary:
      "Turn staples on hand or ingredients nearing expiry into practical home meals.",
    module: "NutriTech",
    category: "Indian Foods",
    href: "/nutriher/food-waste-reduction",
    keywords: [
      "waste",
      "leftovers",
      "expiry",
      "zero waste",
      "recipes",
      "kitchen",
      "pantry",
      "budget",
    ],
  },

  // --- REPRODUCTIVE STAGES & FEMTECH ---
  {
    id: "femtech-periods-calendar",
    title: "Cycle Calendar & Period Health",
    summary:
      "Track periods, cycle phases (menstrual, follicular, ovulation, luteal), and upcoming windows.",
    module: "FemTech",
    category: "Reproductive Stages",
    href: "/femtech/calendar",
    keywords: [
      "period",
      "periods",
      "menstrual",
      "menstruation",
      "cycle",
      "calendar",
      "bleeding",
      "ovulation",
      "follicular",
      "luteal",
      "pms",
      "cramps",
      "late period",
      "tracker",
      "iron",
      "anaemia",
    ],
  },
  {
    id: "femtech-symptoms",
    title: "Symptom Journal (Cramps, Bloating & Fatigue)",
    summary:
      "Log daily cramps, energy, bloating, headaches, mood changes, and comfort patterns.",
    module: "FemTech",
    category: "Symptoms",
    href: "/femtech/symptoms",
    keywords: [
      "symptom",
      "symptoms",
      "cramps",
      "pain",
      "bloating",
      "headache",
      "fatigue",
      "mood swings",
      "acne",
      "back pain",
      "nausea",
      "pms",
      "period",
      "periods",
      "hormones",
    ],
  },
  {
    id: "femtech-hormones",
    title: "Cycle & Hormone Awareness Explorer",
    summary:
      "Interactive cycle animation theater explaining estrogen, progesterone, and each menstrual phase.",
    module: "FemTech",
    category: "Reproductive Stages",
    href: "/femtech/hormones",
    keywords: [
      "hormone",
      "hormones",
      "estrogen",
      "progesterone",
      "lh",
      "fsh",
      "menstrual",
      "follicular",
      "ovulation",
      "luteal",
      "period",
      "periods",
      "cycle",
      "anatomy",
      "uterus",
      "ovaries",
      "pcos",
    ],
  },
  {
    id: "femtech-life-stages",
    title: "Reproductive Life Stages (Puberty to Menopause)",
    summary:
      "7-language guides covering childhood, puberty, adulthood, pregnancy, postpartum, and menopause.",
    module: "FemTech",
    category: "Reproductive Stages",
    href: "/femtech/life-stages",
    keywords: [
      "pregnancy",
      "pregnant",
      "trimester",
      "postpartum",
      "breastfeeding",
      "lactation",
      "puberty",
      "adolescence",
      "teen",
      "childhood",
      "adulthood",
      "menopause",
      "perimenopause",
      "reproductive",
      "life stage",
      "stages",
      "periods",
    ],
  },
  {
    id: "nutritech-life-stage-motherhood",
    title: "Pregnancy, Postpartum & Breastfeeding Nutrition",
    summary:
      "Life-stage nutrition guides including trimester meal ideas, folate, iron, and breastfeeding tips.",
    module: "NutriTech",
    category: "Reproductive Stages",
    href: "/nutritech/life-stage",
    keywords: [
      "pregnancy",
      "pregnant",
      "motherhood",
      "trimester",
      "postpartum",
      "breastfeeding",
      "lactation",
      "prenatal",
      "folate",
      "iron",
      "calcium",
      "nausea",
      "life stage",
      "adolescence",
      "older adulthood",
      "childhood",
    ],
  },
  {
    id: "femtech-insights",
    title: "Monthly Cycle Insights & Trends",
    summary:
      "Review cycle length patterns, recurring symptoms, and monthly reproductive health summaries.",
    module: "FemTech",
    category: "Reproductive Stages",
    href: "/femtech/insights",
    keywords: [
      "insights",
      "monthly",
      "cycle",
      "period",
      "periods",
      "trends",
      "symptoms",
      "patterns",
    ],
  },
  {
    id: "femtech-myths",
    title: "Menstrual & Reproductive Myth vs. Fact",
    summary:
      "Clear evidence-based answers dispelling common period, pregnancy, and hormone myths.",
    module: "FemTech",
    category: "Reproductive Stages",
    href: "/femtech/myths",
    keywords: [
      "myth",
      "myths",
      "fact",
      "facts",
      "period",
      "periods",
      "menstrual",
      "pregnancy",
      "hormones",
      "education",
    ],
  },

  // --- YOGA, BREATHING & MENTAL WELLNESS ---
  {
    id: "yoga-library",
    title: "Gentle Yoga Poses for Stress & Cramps",
    summary:
      "Explore Sukhasana, Balasana (Child's Pose), Cat-Cow, Viparita Karani, and Savasana.",
    module: "Mental Wellbeing",
    category: "Yoga & Breathing",
    href: "/mentalwellbeing/practices?tab=yoga",
    keywords: [
      "yoga",
      "pose",
      "poses",
      "asana",
      "sukhasana",
      "balasana",
      "child pose",
      "child's pose",
      "cat cow",
      "cat-cow",
      "marjaryasana",
      "viparita karani",
      "legs up the wall",
      "savasana",
      "stretch",
      "stretching",
      "stress",
      "cramps",
      "back pain",
      "period",
      "relax",
      "flexibility",
    ],
  },
  {
    id: "meditation-breathing",
    title: "Stress Relief, Guided Breathing & Meditation",
    summary:
      "Interactive inhale-hold-exhale breathing pacer (pranayama) and calm meditation timer.",
    module: "Mental Wellbeing",
    category: "Yoga & Breathing",
    href: "/mentalwellbeing/practices?tab=meditation",
    keywords: [
      "stress",
      "breathing",
      "breath",
      "pranayama",
      "meditation",
      "calm",
      "anxiety",
      "anxious",
      "overwhelmed",
      "mindfulness",
      "box breathing",
      "relax",
      "relaxation",
      "burnout",
    ],
  },
  {
    id: "acupressure-guide",
    title: "Educational Acupressure Points Guide",
    summary:
      "Traditional context and gentle safety guidance for tension, headache, and cramp comfort.",
    module: "Mental Wellbeing",
    category: "Yoga & Breathing",
    href: "/mentalwellbeing/practices?tab=acupressure",
    keywords: [
      "acupressure",
      "pressure points",
      "headache",
      "migraine",
      "cramps",
      "stress",
      "tension",
      "sleep",
      "nausea",
    ],
  },
  {
    id: "stress-monitor",
    title: "Stress Management & Daily Monitor",
    summary:
      "Log daily stress levels, spot triggers, and jump straight to breathing exercises.",
    module: "Mental Wellbeing",
    category: "Symptoms",
    href: "/mentalwellbeing/stress",
    keywords: [
      "stress",
      "stress management",
      "anxiety",
      "tension",
      "overwhelmed",
      "burnout",
      "pressure",
      "breathing",
      "calm",
      "mental health",
    ],
  },
  {
    id: "mood-check-in",
    title: "HERMind Daily Mood Check-In",
    summary: "Log your mood, emotions, stress, energy, and gentle daily reflections.",
    module: "Mental Wellbeing",
    category: "Mental Wellness",
    href: "/mentalwellbeing/check-in",
    keywords: [
      "mood",
      "check-in",
      "emotions",
      "happy",
      "sad",
      "anxious",
      "calm",
      "energy",
      "fatigue",
      "stress",
      "mental health",
      "hermind",
    ],
  },
  {
    id: "sleep-tracker",
    title: "Sleep Wellness Tracker & Bedtime Calculator",
    summary:
      "Track bedtime, wake time, duration, sleep quality, and gentle insomnia tips.",
    module: "Mental Wellbeing",
    category: "Symptoms",
    href: "/mentalwellbeing/sleep",
    keywords: [
      "sleep",
      "insomnia",
      "rest",
      "bedtime",
      "tired",
      "fatigue",
      "nap",
      "wake",
      "sleep hygiene",
      "stress",
    ],
  },
  {
    id: "wellness-insights",
    title: "Personalised Mental Wellness Insights",
    summary: "Visual trends linking your mood, stress, sleep, and daily energy.",
    module: "Mental Wellbeing",
    category: "Mental Wellness",
    href: "/mentalwellbeing/insights",
    keywords: [
      "insights",
      "trends",
      "mood",
      "stress",
      "sleep",
      "energy",
      "charts",
      "analytics",
    ],
  },
  {
    id: "private-journal",
    title: "Private Journal & 5-4-3-2-1 Grounding",
    summary: "Reflective writing prompts and sensory grounding for anxious moments.",
    module: "Mental Wellbeing",
    category: "Mental Wellness",
    href: "/mentalwellbeing/journal",
    keywords: [
      "journal",
      "diary",
      "grounding",
      "anxiety",
      "panic",
      "stress",
      "reflection",
      "writing",
      "mindfulness",
    ],
  },
  {
    id: "mw-ai-assistant",
    title: "AI Wellbeing Assistant",
    summary: "Supportive general self-care suggestions with privacy consent controls.",
    module: "Mental Wellbeing",
    category: "Mental Wellness",
    href: "/mentalwellbeing/assistant",
    keywords: [
      "assistant",
      "ai",
      "chat",
      "support",
      "self-care",
      "stress",
      "calm",
      "anxiety",
    ],
  },
  {
    id: "resources-safety",
    title: "Resources, Helplines & Safety Support",
    summary: "Educational guides and verified professional mental health support contacts.",
    module: "Mental Wellbeing",
    category: "Mental Wellness",
    href: "/mentalwellbeing/resources",
    keywords: [
      "help",
      "helpline",
      "crisis",
      "safety",
      "support",
      "therapy",
      "counseling",
      "resources",
      "stress",
      "anxiety",
    ],
  },
];

export function searchWellHer(rawQuery: string, limit = 7): WellHerSearchEntry[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    // Helpful diverse defaults spanning all 3 modules
    return [
      WELLHER_SEARCH_INDEX[0], // Iron
      WELLHER_SEARCH_INDEX[1], // Protein
      WELLHER_SEARCH_INDEX[12], // Periods
      WELLHER_SEARCH_INDEX[16], // Pregnancy
      WELLHER_SEARCH_INDEX[19], // Yoga
      WELLHER_SEARCH_INDEX[20], // Stress & Breathing
    ].slice(0, limit);
  }

  const tokens = query.split(/\s+/).filter(Boolean);

  const scored: Array<{ entry: WellHerSearchEntry; score: number }> = [];

  for (const entry of WELLHER_SEARCH_INDEX) {
    const title = entry.title.toLowerCase();
    const summary = entry.summary.toLowerCase();
    const category = entry.category.toLowerCase();
    const mod = entry.module.toLowerCase();
    const kws = entry.keywords.map((k) => k.toLowerCase());

    let totalScore = 0;
    let allMatched = true;

    for (const token of tokens) {
      let tokenScore = 0;

      if (title === token || title.startsWith(`${token} `)) tokenScore += 10;
      else if (title.includes(token)) tokenScore += 5;

      if (kws.includes(token)) tokenScore += 8;
      else if (kws.some((kw) => kw.includes(token) || token.includes(kw)))
        tokenScore += 4;

      if (category.includes(token) || mod.includes(token)) tokenScore += 3;
      if (summary.includes(token)) tokenScore += 2;

      if (tokenScore === 0) {
        allMatched = false;
        break;
      }
      totalScore += tokenScore;
    }

    if (allMatched && totalScore > 0) {
      scored.push({ entry, score: totalScore });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.entry);
}
