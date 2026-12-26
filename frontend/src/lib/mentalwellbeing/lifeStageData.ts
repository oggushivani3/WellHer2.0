export type LifeStageSlug =
  | "adolescence"
  | "young-adulthood"
  | "pregnancy-postpartum"
  | "midlife-adulthood"
  | "menopause-older";

export type BrainRegionKey =
  | "prefrontal-cortex"
  | "hippocampus"
  | "amygdala"
  | "cerebellum";

export type NutritionCategory =
  | "healthy-fats"
  | "vitamins"
  | "minerals"
  | "protein"
  | "fruits-vegetables";

export interface BrainRegionDefinition {
  key: BrainRegionKey;
  name: string;
  generalFunction: string;
  color: string;
  position: [number, number, number];
}

export interface BrainFoodItem {
  name: string;
  emoji: string;
  importantNutrient: string;
  howItSupports: string;
  simpleIdeas: string;
  dietaryType: "vegetarian" | "non-vegetarian";
  category: NutritionCategory;
}

export interface LifeStageActivityItem {
  title: string;
  description: string;
  href: string;
  tag: string;
}

export interface LifeStageQuizQuestion {
  question: string;
  options: readonly string[];
  correctIndex: number;
  explanation: string;
}

export interface LifeStageHabitItem {
  pillar: "Sleep" | "Movement" | "Hydration" | "Learning" | "Stress Care";
  tip: string;
}

export interface LifeStageDefinition {
  slug: LifeStageSlug;
  cardTitle: string;
  ageBadge: string;
  shortDescription: string;
  pageTitle: string;
  subtitle: string;
  characterLabel: string;
  characterTone: string;
  accentBg: string;
  accentBorder: string;
  developmentSummary: string;
  sleepHoursRecommended: string;
  sleepAndMemoryNote: string;
  focusAndMemoryTips: readonly string[];
  emotionalWellbeingNote: string;
  individualVariationNote: string;
  medicalGuidanceNote?: string;
  regionRelevance: Record<BrainRegionKey, string>;
  foods: readonly BrainFoodItem[];
  activities: readonly LifeStageActivityItem[];
  dailyHabits: readonly LifeStageHabitItem[];
  didYouKnow: readonly string[];
  quiz: readonly LifeStageQuizQuestion[];
}

export const BRAIN_REGIONS: readonly BrainRegionDefinition[] = [
  {
    key: "prefrontal-cortex",
    name: "Prefrontal Cortex",
    generalFunction:
      "Supports planning, attention, decision-making, working memory, and thoughtful emotional regulation.",
    color: "#D97AA6",
    position: [0, 0.25, 0.65],
  },
  {
    key: "hippocampus",
    name: "Hippocampus",
    generalFunction:
      "Plays a central role in forming new memories, spatial learning, and connecting experiences with context.",
    color: "#9E6BB8",
    position: [-0.42, -0.05, 0.05],
  },
  {
    key: "amygdala",
    name: "Amygdala",
    generalFunction:
      "Processes emotional salience, threat awareness, and how strongly we notice or remember emotional events.",
    color: "#E09A6C",
    position: [0.38, -0.1, 0.15],
  },
  {
    key: "cerebellum",
    name: "Cerebellum",
    generalFunction:
      "Coordinates smooth movement, posture, balance, and timing—and also contributes to attention and learning.",
    color: "#6FA387",
    position: [0, -0.45, -0.5],
  },
];

export const NUTRITION_CATEGORY_LABELS: ReadonlyArray<{
  value: "all" | NutritionCategory;
  label: string;
}> = [
  { value: "all", label: "All Nutrients" },
  { value: "healthy-fats", label: "Healthy Fats" },
  { value: "vitamins", label: "Vitamins" },
  { value: "minerals", label: "Minerals" },
  { value: "protein", label: "Protein Sources" },
  { value: "fruits-vegetables", label: "Fruits & Vegetables" },
];

export const LIFE_STAGES: readonly LifeStageDefinition[] = [
  {
    slug: "adolescence",
    cardTitle: "Adolescence",
    ageBadge: "13–19 years",
    shortDescription:
      "Brain maturation, memory consolidation, emotional awareness & study focus.",
    pageTitle: "Understanding Your Growing Brain",
    subtitle:
      "Explore how learning, memory, emotional awareness, and sleep work together during the teen years.",
    characterLabel: "Adolescent Girl",
    characterTone: "#F5C6D8",
    accentBg: "bg-[#FDF1F7]",
    accentBorder: "border-[#F0CFE0]",
    developmentSummary:
      "During adolescence, the brain undergoes active neural remodeling—strengthening frequently used connections and gradually maturing networks involved in planning, focus, and long-term decision-making.",
    sleepHoursRecommended: "8–10 hours per night",
    sleepAndMemoryNote:
      "Consistent sleep is when the brain consolidates what you studied or practiced during the day, supporting attention, memory recall, and steadier daytime mood.",
    focusAndMemoryTips: [
      "Use 25-minute focused study blocks followed by 5-minute screen-free breaks.",
      "Practice active recall (testing yourself) instead of just re-reading notes.",
      "Get 20–30 minutes of daily movement to support attention and mood.",
    ],
    emotionalWellbeingNote:
      "Because emotional processing regions often respond quickly while planning networks are still maturing, intense feelings are a normal part of growing—not a flaw.",
    individualVariationNote:
      "Every teenager's pace of development, energy, and learning style is unique.",
    regionRelevance: {
      "prefrontal-cortex":
        "Continues maturing through the late teens and twenties, gradually strengthening planning, impulse pause, and study focus.",
      hippocampus:
        "Actively supports school learning, new skills, and consolidating memories during deep sleep.",
      amygdala:
        "Highly responsive to social cues and emotions during adolescence, making calm breathing and reflection helpful.",
      cerebellum:
        "Supports coordination, sports, musical skills, and steady cognitive timing.",
    },
    foods: [
      {
        name: "Eggs",
        emoji: "🥚",
        importantNutrient: "Choline & Protein",
        howItSupports:
          "Choline contributes to normal cell membrane structure and neurotransmitter synthesis.",
        simpleIdeas: "Boiled egg with whole-grain toast, or vegetable omelette.",
        dietaryType: "non-vegetarian",
        category: "protein",
      },
      {
        name: "Fatty Fish",
        emoji: "🐟",
        importantNutrient: "Omega-3 Fatty Acids",
        howItSupports:
          "Omega-3 fats (DHA/EPA) are structural components of normal brain cell membranes.",
        simpleIdeas: "Grilled fish with lemon and steamed greens.",
        dietaryType: "non-vegetarian",
        category: "healthy-fats",
      },
      {
        name: "Walnuts & Seeds",
        emoji: "🌰",
        importantNutrient: "ALA Omega-3 & Healthy Fats",
        howItSupports:
          "Provides plant-based healthy fats and vitamin E that support normal cellular health.",
        simpleIdeas: "A small handful of walnuts, chia, or flaxseeds over curd or oats.",
        dietaryType: "vegetarian",
        category: "healthy-fats",
      },
      {
        name: "Leafy Vegetables",
        emoji: "🥬",
        importantNutrient: "Folate & Iron",
        howItSupports:
          "Folate and iron support normal oxygen transport and everyday energy metabolism.",
        simpleIdeas: "Spinach dal, palak paneer, or mixed greens.",
        dietaryType: "vegetarian",
        category: "vitamins",
      },
      {
        name: "Fruits & Whole Grains",
        emoji: "🫐",
        importantNutrient: "Fibre & Steady Glucose",
        howItSupports:
          "Provides steady, sustained energy for school focus without sharp blood-sugar swings.",
        simpleIdeas: "Oats with berries or banana and whole-wheat roti.",
        dietaryType: "vegetarian",
        category: "fruits-vegetables",
      },
      {
        name: "Milk, Curd & Alternatives",
        emoji: "🥛",
        importantNutrient: "Protein, Calcium & B12",
        howItSupports:
          "Supports normal nervous system function and steady growth.",
        simpleIdeas: "Plain curd bowl, buttermilk, or fortified soy milk.",
        dietaryType: "vegetarian",
        category: "minerals",
      },
    ],
    activities: [
      {
        title: "25-Minute Study Focus + 5-Minute Reset",
        description: "Pair short study blocks with screen-free stretching or breathing.",
        href: "/mentalwellbeing/practices?tab=meditation",
        tag: "Focus & Study",
      },
      {
        title: "Evening Sleep Wind-Down",
        description: "Log bedtime and build a calm pre-sleep routine.",
        href: "/mentalwellbeing/sleep",
        tag: "Sleep Habits",
      },
      {
        title: "Emotional Awareness Check-In",
        description: "Name how you feel after school without judgment.",
        href: "/mentalwellbeing/check-in",
        tag: "Emotional Awareness",
      },
    ],
    dailyHabits: [
      { pillar: "Sleep", tip: "Aim for a consistent 8–10 hour sleep window to support memory consolidation." },
      { pillar: "Movement", tip: "20–30 minutes of brisk walking, cycling, or dance helps clear mental fog." },
      { pillar: "Hydration", tip: "Keep a water bottle at your study desk; even mild dehydration affects focus." },
      { pillar: "Learning", tip: "Use 25-minute study blocks with 5-minute screen-free breaks." },
      { pillar: "Stress Care", tip: "Practice 4-4-6 breathing before exams or overwhelming moments." },
    ],
    didYouKnow: [
      "The prefrontal cortex—responsible for planning and impulse pause—continues maturing into your mid-twenties.",
      "During deep sleep, the hippocampus replays and strengthens what you learned during the school day.",
      "Teen brains are naturally wired for curiosity, social connection, and rapid skill acquisition.",
    ],
    quiz: [
      {
        question: "Which brain region continues maturing through the late teens and early twenties to support planning?",
        options: ["Prefrontal Cortex", "Cerebellum", "Brainstem"],
        correctIndex: 0,
        explanation: "The prefrontal cortex matures gradually into the mid-twenties, supporting planning and decision-making.",
      },
      {
        question: "Why is consistent sleep especially helpful during adolescence?",
        options: [
          "It replaces the need for daytime hydration",
          "It helps the hippocampus consolidate daily learning and memories",
          "It stops all emotional responses",
        ],
        correctIndex: 1,
        explanation: "Sleep is when the brain consolidates newly learned information and supports steadier daytime mood.",
      },
    ],
  },
  {
    slug: "young-adulthood",
    cardTitle: "Young Adulthood",
    ageBadge: "20–35 years",
    shortDescription:
      "Executive planning, sustained attention, stress balance & career learning.",
    pageTitle: "Fuel Your Mind Through Young Adulthood",
    subtitle:
      "Support attention, planning, emotional balance, and sustainable energy across work and personal life.",
    characterLabel: "Young Adult Woman",
    characterTone: "#E6D0F0",
    accentBg: "bg-[#F7F1FC]",
    accentBorder: "border-[#E3D0EE]",
    developmentSummary:
      "In young adulthood, prefrontal networks reach full maturity—supporting complex planning, career learning, independent decision-making, and flexible emotional regulation.",
    sleepHoursRecommended: "7–9 hours per night",
    sleepAndMemoryNote:
      "Protecting consistent sleep and regular meals helps keep working memory and attention steady during demanding schedules.",
    focusAndMemoryTips: [
      "Single-task on one priority at a time to reduce working-memory fatigue.",
      "Take a 2-minute breathing reset between meetings or deep-work blocks.",
      "Pair morning caffeine with water and balanced protein for steady focus.",
    ],
    emotionalWellbeingNote:
      "Balancing ambition, relationships, and rest is an ongoing skill; brief daily check-ins help you notice tension before burnout builds.",
    individualVariationNote:
      "Workloads, routines, and stress responses vary widely from person to person.",
    regionRelevance: {
      "prefrontal-cortex":
        "Drives executive planning, prioritizing tasks, and pausing before reacting under pressure.",
      hippocampus:
        "Supports continuous learning, new career skills, and organizing daily memories.",
      amygdala:
        "Works in tandem with the prefrontal cortex to balance emotional alertness with calm perspective.",
      cerebellum:
        "Coordinates physical movement, posture during desk work, and practiced habits.",
    },
    foods: [
      {
        name: "Fatty Fish",
        emoji: "🐟",
        importantNutrient: "Omega-3 (EPA & DHA)",
        howItSupports:
          "Supports normal brain cell membrane fluidity and everyday cognitive health.",
        simpleIdeas: "Baked salmon or mackerel twice a week.",
        dietaryType: "non-vegetarian",
        category: "healthy-fats",
      },
      {
        name: "Nuts & Seeds",
        emoji: "🥜",
        importantNutrient: "Healthy Fats & Vitamin E",
        howItSupports:
          "Vitamin E acts as an antioxidant supporting normal cellular protection.",
        simpleIdeas: "Almonds, pumpkin seeds, or sunflower seeds as a desk snack.",
        dietaryType: "vegetarian",
        category: "healthy-fats",
      },
      {
        name: "Berries",
        emoji: "🫐",
        importantNutrient: "Polyphenols & Vitamin C",
        howItSupports:
          "Plant compounds that support normal vascular and cellular health.",
        simpleIdeas: "Blueberries or strawberries mixed into yogurt or smoothies.",
        dietaryType: "vegetarian",
        category: "fruits-vegetables",
      },
      {
        name: "Leafy Greens",
        emoji: "🥬",
        importantNutrient: "Folate & Magnesium",
        howItSupports:
          "Supports normal nervous system function and energy metabolism.",
        simpleIdeas: "Kale, spinach, or methi sautéed with garlic.",
        dietaryType: "vegetarian",
        category: "vitamins",
      },
      {
        name: "Whole Grains",
        emoji: "🌾",
        importantNutrient: "Complex Carbohydrates & B-Vitamins",
        howItSupports:
          "Provides steady glucose fuel for sustained daytime concentration.",
        simpleIdeas: "Quinoa bowls, brown rice, or millet khichdi.",
        dietaryType: "vegetarian",
        category: "minerals",
      },
      {
        name: "Eggs & Legumes",
        emoji: "🫘",
        importantNutrient: "Protein, Choline & Iron",
        howItSupports:
          "Supplies amino acids needed for normal neurotransmitter production.",
        simpleIdeas: "Chickpea salad, lentil soup, or boiled eggs.",
        dietaryType: "vegetarian",
        category: "protein",
      },
    ],
    activities: [
      {
        title: "Work-Life Boundary Reflection",
        description: "Jot down one boundary for tonight in your private journal.",
        href: "/mentalwellbeing/journal",
        tag: "Work-Life Balance",
      },
      {
        title: "Mindful Desk Breathing",
        description: "2-minute 4-4-6 breathing reset between meetings.",
        href: "/mentalwellbeing/practices?tab=meditation",
        tag: "Stress Management",
      },
      {
        title: "Gentle Movement Break",
        description: "Release neck and shoulder tension with Cat-Cow or Tadasana.",
        href: "/mentalwellbeing/practices?tab=yoga",
        tag: "Focus Routine",
      },
    ],
    dailyHabits: [
      { pillar: "Sleep", tip: "Protect a steady 7–9 hour sleep schedule even on busy workweeks." },
      { pillar: "Movement", tip: "Break up long desk hours with short walks or gentle yoga stretches." },
      { pillar: "Hydration", tip: "Pair morning coffee or tea with a full glass of water." },
      { pillar: "Learning", tip: "Single-tasking on one priority at a time reduces cognitive fatigue." },
      { pillar: "Stress Care", tip: "Use a 2-minute breathing reset between meetings to unwind." },
    ],
    didYouKnow: [
      "Prefrontal networks reach full maturity in young adulthood, supporting complex long-term planning.",
      "Frequent multitasking can tire working memory faster than focused single-tasking.",
      "Regular aerobic movement supports healthy blood flow to the hippocampus.",
    ],
    quiz: [
      {
        question: "Which brain region coordinates executive planning and prioritizing tasks?",
        options: ["Amygdala", "Prefrontal Cortex", "Cerebellum"],
        correctIndex: 1,
        explanation: "The prefrontal cortex drives executive planning, attention, and thoughtful decision-making.",
      },
      {
        question: "What is a practical way to reduce cognitive fatigue during a busy workday?",
        options: [
          "Skip meals to save time",
          "Single-task on one priority with brief movement or breathing breaks",
          "Check notifications every 2 minutes",
        ],
        correctIndex: 1,
        explanation: "Single-tasking paired with short recovery breaks helps keep working memory steady.",
      },
    ],
  },
  {
    slug: "pregnancy-postpartum",
    cardTitle: "Pregnancy & Postpartum",
    ageBadge: "Independent of age",
    shortDescription:
      "Maternal wellbeing, rest support, emotional shifts & gentle nutrition.",
    pageTitle: "Supporting Your Mind Through Motherhood",
    subtitle:
      "Gentle, respectful education on sleep, attention, emotional shifts, and supportive care.",
    characterLabel: "Pregnant & Postpartum Woman",
    characterTone: "#FADCE8",
    accentBg: "bg-[#FFF4F8]",
    accentBorder: "border-[#F0C9D9]",
    developmentSummary:
      "During pregnancy and the postpartum period, hormonal shifts, sleep interruptions, and new caregiving demands can influence attention, memory, and emotional sensitivity.",
    sleepHoursRecommended: "7–9 hours (plus short daytime rest)",
    sleepAndMemoryNote:
      "Fragmented rest is common during this stage; short daytime rest pauses and shared support help protect overall wellbeing.",
    focusAndMemoryTips: [
      "Use simple written checklists to ease daily working-memory load.",
      "Take 10–15 minute quiet rest pauses when nighttime sleep is interrupted.",
      "Share caregiving tasks where possible and stay hydrated.",
    ],
    emotionalWellbeingNote:
      "Emotional ups and downs are common, and individual experiences vary widely. Reaching out early to family, friends, or healthcare providers makes a real difference.",
    individualVariationNote:
      "Every pregnancy and postpartum journey is different—never compare your experience to someone else's.",
    medicalGuidanceNote:
      "Pregnancy and postpartum nutrition, fish choices, and supplement needs require individualized guidance from your obstetrician, midwife, or registered dietitian.",
    regionRelevance: {
      "prefrontal-cortex":
        "Adapts to constant multitasking and caregiving priorities, even when sleep is fragmented.",
      hippocampus:
        "Continues forming memories while managing heightened daily mental load.",
      amygdala:
        "Often becomes more attuned to protective caregiving cues and emotional responsiveness.",
      cerebellum:
        "Adjusts posture and balance as the body changes during pregnancy.",
    },
    foods: [
      {
        name: "Leafy Vegetables",
        emoji: "🥬",
        importantNutrient: "Folate & Fibre",
        howItSupports:
          "Folate is an essential B-vitamin supporting normal cellular growth and nervous system health.",
        simpleIdeas: "Cooked spinach, amaranth greens, or vegetable soups.",
        dietaryType: "vegetarian",
        category: "vitamins",
      },
      {
        name: "Lentils & Beans",
        emoji: "🫘",
        importantNutrient: "Protein, Folate & Iron",
        howItSupports:
          "Provides plant protein and iron to support normal energy and oxygen transport.",
        simpleIdeas: "Moong dal, rajma, or soft lentil stew.",
        dietaryType: "vegetarian",
        category: "protein",
      },
      {
        name: "Eggs",
        emoji: "🥚",
        importantNutrient: "Choline & Protein",
        howItSupports:
          "Choline supports normal cell membrane structure (cook thoroughly during pregnancy).",
        simpleIdeas: "Well-cooked scrambled eggs with whole-grain toast.",
        dietaryType: "non-vegetarian",
        category: "protein",
      },
      {
        name: "Low-Mercury Fish Options",
        emoji: "🐟",
        importantNutrient: "Omega-3 (DHA)",
        howItSupports:
          "Supports normal brain and visual tissue structure when chosen safely per clinical advice.",
        simpleIdeas: "Fully cooked low-mercury fish as advised by your doctor.",
        dietaryType: "non-vegetarian",
        category: "healthy-fats",
      },
      {
        name: "Dairy or Fortified Alternatives",
        emoji: "🥛",
        importantNutrient: "Calcium, Protein & B12",
        howItSupports:
          "Supports normal bone and nervous system health.",
        simpleIdeas: "Pasteurized curd, paneer, or calcium-fortified plant milk.",
        dietaryType: "vegetarian",
        category: "minerals",
      },
      {
        name: "Fruits & Vegetables",
        emoji: "🍊",
        importantNutrient: "Vitamins, Potassium & Hydration",
        howItSupports:
          "Provides gentle hydration, fibre, and micronutrients.",
        simpleIdeas: "Fresh oranges, berries, carrots, and steamed vegetables.",
        dietaryType: "vegetarian",
        category: "fruits-vegetables",
      },
    ],
    activities: [
      {
        title: "Emotional Reflection Check-In",
        description: "Check in gently with your mood and energy without pressure.",
        href: "/mentalwellbeing/check-in",
        tag: "Emotional Reflection",
      },
      {
        title: "Quiet Breathing & Relaxation",
        description: "Short, seated breathing pauses while resting.",
        href: "/mentalwellbeing/practices?tab=meditation",
        tag: "Relaxation",
      },
      {
        title: "Professional & Crisis Support",
        description: "Review verified helplines and guidance on seeking care.",
        href: "/mentalwellbeing/resources",
        tag: "Support Guidance",
      },
    ],
    dailyHabits: [
      { pillar: "Sleep", tip: "Rest when you can and share nighttime caregiving where possible." },
      { pillar: "Movement", tip: "Gentle, clinician-approved walks or light stretching support mood." },
      { pillar: "Hydration", tip: "Keep water nearby throughout the day, especially if breastfeeding." },
      { pillar: "Learning", tip: "Use simple checklists or reminders to ease daily mental load." },
      { pillar: "Stress Care", tip: "Reach out early to loved ones or your healthcare provider for support." },
    ],
    didYouKnow: [
      "Heightened emotional responsiveness during motherhood helps attune to caregiving cues.",
      "Fragmented sleep—not a loss of capability—often explains temporary forgetfulness.",
      "Nutrition and supplement needs during pregnancy vary and should be guided by your clinician.",
    ],
    quiz: [
      {
        question: "What often contributes to temporary forgetfulness during pregnancy and postpartum?",
        options: [
          "Fragmented sleep and heightened daily mental load",
          "Permanent memory loss",
          "Drinking too much water",
        ],
        correctIndex: 0,
        explanation: "Interrupted rest and new caregiving demands commonly affect short-term attention.",
      },
      {
        question: "Who should guide pregnancy nutrition and supplement choices?",
        options: [
          "Generic social media posts",
          "Your obstetrician, midwife, or registered dietitian",
          "No guidance is needed",
        ],
        correctIndex: 1,
        explanation: "Pregnancy nutrition and supplement choices require individualized professional guidance.",
      },
    ],
  },
  {
    slug: "midlife-adulthood",
    cardTitle: "Midlife Adulthood",
    ageBadge: "36–59 years",
    shortDescription:
      "Cognitive resilience, lifelong learning, stress recovery & rest.",
    pageTitle: "Maintaining Your Brain and Emotional Wellbeing",
    subtitle:
      "Nurture cognitive health, lifelong learning, stress resilience, and restorative sleep.",
    characterLabel: "Midlife Adult Woman",
    characterTone: "#E4D4EC",
    accentBg: "bg-[#F8F3FC]",
    accentBorder: "border-[#E3D1EE]",
    developmentSummary:
      "Midlife brings deep accumulated knowledge and perspective alongside busy family, career, and caregiving responsibilities. Staying mentally active and socially connected supports ongoing cognitive health.",
    sleepHoursRecommended: "7–9 hours per night",
    sleepAndMemoryNote:
      "Consistent sleep routines and stress-recovery breaks help keep attention and everyday recall sharp.",
    focusAndMemoryTips: [
      "Challenge your hippocampus by learning a new skill, hobby, or language.",
      "Combine brisk walking with gentle strength or yoga mobility.",
      "Protect a screen-free 30-minute wind-down before bed.",
    ],
    emotionalWellbeingNote:
      "Cognitive and emotional experiences vary between individuals—prioritizing rest and meaningful connection is key.",
    individualVariationNote:
      "Every woman's midlife schedule, health, and cognitive rhythm is unique.",
    regionRelevance: {
      "prefrontal-cortex":
        "Supports complex judgment, mentoring, and balancing competing responsibilities.",
      hippocampus:
        "Continues forming new connections when you learn new skills, languages, or hobbies.",
      amygdala:
        "Benefits from regular stress-recovery habits like mindfulness and walking.",
      cerebellum:
        "Supports physical coordination and active movement routines.",
    },
    foods: [
      {
        name: "Fatty Fish",
        emoji: "🐟",
        importantNutrient: "Omega-3 Fatty Acids",
        howItSupports:
          "Supports normal brain cell membrane integrity and cardiovascular health.",
        simpleIdeas: "Grilled fish with herbs and roasted vegetables.",
        dietaryType: "non-vegetarian",
        category: "healthy-fats",
      },
      {
        name: "Nuts & Seeds",
        emoji: "🌰",
        importantNutrient: "Healthy Fats & Vitamin E",
        howItSupports:
          "Provides unsaturated fats and antioxidant vitamin E.",
        simpleIdeas: "Walnuts, almonds, and flaxseeds.",
        dietaryType: "vegetarian",
        category: "healthy-fats",
      },
      {
        name: "Berries",
        emoji: "🫐",
        importantNutrient: "Flavonoids & Fibre",
        howItSupports:
          "Plant compounds that support normal vascular and cellular function.",
        simpleIdeas: "Fresh berries with oats or plain yogurt.",
        dietaryType: "vegetarian",
        category: "fruits-vegetables",
      },
      {
        name: "Leafy Vegetables",
        emoji: "🥬",
        importantNutrient: "Folate, Lutein & Vitamin K",
        howItSupports:
          "Supports normal cellular and vascular health.",
        simpleIdeas: "Spinach, broccoli, or greens in stir-fries.",
        dietaryType: "vegetarian",
        category: "vitamins",
      },
      {
        name: "Whole Grains",
        emoji: "🌾",
        importantNutrient: "Fibre & B-Vitamins",
        howItSupports:
          "Supports steady energy and gut-brain metabolic balance.",
        simpleIdeas: "Millets, oats, or whole-grain bread.",
        dietaryType: "vegetarian",
        category: "minerals",
      },
      {
        name: "Beans & Legumes",
        emoji: "🫘",
        importantNutrient: "Plant Protein & Magnesium",
        howItSupports:
          "Supports normal muscle, nerve, and energy function.",
        simpleIdeas: "Lentil soup, chickpeas, or black bean bowls.",
        dietaryType: "vegetarian",
        category: "protein",
      },
    ],
    activities: [
      {
        title: "Track Sleep & Stress Patterns",
        description: "Spot how busy weeks affect your rest quality.",
        href: "/mentalwellbeing/sleep",
        tag: "Sleep Education",
      },
      {
        title: "Gentle Yoga & Mobility",
        description: "Keep joints and posture comfortable with daily poses.",
        href: "/mentalwellbeing/practices?tab=yoga",
        tag: "Mindful Movement",
      },
      {
        title: "Reflective Journaling",
        description: "Capture ideas, gratitude, and personal goals.",
        href: "/mentalwellbeing/journal",
        tag: "Mental Clarity",
      },
    ],
    dailyHabits: [
      { pillar: "Sleep", tip: "Keep a consistent wind-down routine to support deep, restorative rest." },
      { pillar: "Movement", tip: "Combine brisk walking with gentle strength or yoga mobility." },
      { pillar: "Hydration", tip: "Stay steadily hydrated across busy family and workdays." },
      { pillar: "Learning", tip: "Challenge your brain with a new skill, language, or creative hobby." },
      { pillar: "Stress Care", tip: "Schedule intentional recovery breaks and meaningful social connection." },
    ],
    didYouKnow: [
      "The adult hippocampus continues forming new neural connections when you learn unfamiliar skills.",
      "Social connection and meaningful conversation are strongly linked with emotional resilience.",
      "Midlife cognitive rhythms vary widely—consistent sleep and movement support everyday clarity.",
    ],
    quiz: [
      {
        question: "Which activity actively engages the hippocampus in midlife?",
        options: [
          "Learning a new skill, hobby, or language",
          "Avoiding all mental challenges",
          "Skipping sleep",
        ],
        correctIndex: 0,
        explanation: "Novel learning stimulates the hippocampus and supports ongoing cognitive flexibility.",
      },
      {
        question: "Which nutrient group in fatty fish and walnuts supports normal brain cell membranes?",
        options: ["Omega-3 fatty acids", "Refined sugar", "Sodium"],
        correctIndex: 0,
        explanation: "Omega-3 fatty acids are structural components of normal brain cell membranes.",
      },
    ],
  },
  {
    slug: "menopause-older",
    cardTitle: "Menopause & Older Adulthood",
    ageBadge: "45+ years",
    shortDescription:
      "Healthy ageing, sleep routines, memory support & social connection.",
    pageTitle: "Supporting Your Brain Through Life's Changes",
    subtitle:
      "Understand normal cognitive ageing, sleep routines, lifelong curiosity, and social connection.",
    characterLabel: "Mature Woman",
    characterTone: "#F0DCE6",
    accentBg: "bg-[#FCF5F9]",
    accentBorder: "border-[#E9CEDD]",
    developmentSummary:
      "Normal cognitive ageing involves gradual shifts in processing speed while vocabulary, wisdom, and long-term knowledge remain strong. Some women also notice temporary focus or sleep changes during menopause, though experiences vary widely.",
    sleepHoursRecommended: "7–8 hours per night",
    sleepAndMemoryNote:
      "Regular sleep-wake times, cool sleeping environments, and daytime movement support both rest and daytime clarity.",
    focusAndMemoryTips: [
      "Read, solve puzzles, or join community learning groups to stay curious.",
      "Walk daily and practice balance-friendly movement for steady circulation.",
      "Stay socially connected—meaningful conversation supports cognitive health.",
    ],
    emotionalWellbeingNote:
      "Staying socially engaged, reading, and learning new skills help keep the mind curious and connected.",
    individualVariationNote:
      "Not everyone experiences menopause-related sleep or focus shifts—individual experiences vary.",
    regionRelevance: {
      "prefrontal-cortex":
        "Continues supporting thoughtful judgment, planning, and lifelong learning.",
      hippocampus:
        "Responds positively to regular walking, reading, social conversation, and good sleep.",
      amygdala:
        "Supports emotional wisdom and calm perspective.",
      cerebellum:
        "Benefits from balance-friendly movement and gentle stretching.",
    },
    foods: [
      {
        name: "Fatty Fish",
        emoji: "🐟",
        importantNutrient: "Omega-3 & Vitamin D",
        howItSupports:
          "Supports normal brain membrane structure and bone-muscle health.",
        simpleIdeas: "Steamed or baked fish with lemon and herbs.",
        dietaryType: "non-vegetarian",
        category: "healthy-fats",
      },
      {
        name: "Nuts & Seeds",
        emoji: "🥜",
        importantNutrient: "Healthy Fats & Vitamin E",
        howItSupports:
          "Supports normal cellular protection and cardiovascular health.",
        simpleIdeas: "Soaked almonds, walnuts, or sesame seeds.",
        dietaryType: "vegetarian",
        category: "healthy-fats",
      },
      {
        name: "Berries",
        emoji: "🍓",
        importantNutrient: "Antioxidant Polyphenols",
        howItSupports:
          "Supports normal vascular and cellular health.",
        simpleIdeas: "Fresh berries or seasonal fruits.",
        dietaryType: "vegetarian",
        category: "fruits-vegetables",
      },
      {
        name: "Leafy Vegetables",
        emoji: "🥬",
        importantNutrient: "Calcium, Folate & Vitamin K",
        howItSupports:
          "Supports normal nervous system and bone health.",
        simpleIdeas: "Lightly cooked greens with olive or mustard oil.",
        dietaryType: "vegetarian",
        category: "vitamins",
      },
      {
        name: "Beans & Legumes",
        emoji: "🫘",
        importantNutrient: "Protein & Fibre",
        howItSupports:
          "Supports steady energy and muscle maintenance.",
        simpleIdeas: "Warm dal, sprouts, or chickpea curry.",
        dietaryType: "vegetarian",
        category: "protein",
      },
      {
        name: "Whole Grains",
        emoji: "🌾",
        importantNutrient: "Fibre & Minerals",
        howItSupports:
          "Supports digestive health and steady energy.",
        simpleIdeas: "Oats, ragi, or whole-wheat chapati.",
        dietaryType: "vegetarian",
        category: "minerals",
      },
    ],
    activities: [
      {
        title: "Mindfulness & Calm Breathing",
        description: "Support restful evenings and calm focus.",
        href: "/mentalwellbeing/practices?tab=meditation",
        tag: "Mindfulness",
      },
      {
        title: "Sleep Routine Tracker",
        description: "Monitor bedtime consistency and rest quality.",
        href: "/mentalwellbeing/sleep",
        tag: "Sleep Routines",
      },
      {
        title: "Reading & Reflection Journal",
        description: "Write notes on books, memories, or new skills.",
        href: "/mentalwellbeing/journal",
        tag: "Lifelong Learning",
      },
    ],
    dailyHabits: [
      { pillar: "Sleep", tip: "Keep your bedroom cool and maintain steady sleep-wake times." },
      { pillar: "Movement", tip: "Daily walking and balance-friendly yoga support circulation and steadiness." },
      { pillar: "Hydration", tip: "Sip water regularly throughout the day." },
      { pillar: "Learning", tip: "Read, solve puzzles, or join community learning groups." },
      { pillar: "Stress Care", tip: "Stay socially connected with friends, family, or local groups." },
    ],
    didYouKnow: [
      "Vocabulary, life wisdom, and long-term knowledge often remain strong or even grow with age.",
      "Not everyone experiences menopause-related sleep or focus shifts—individual experiences vary.",
      "Regular walking, reading, and social engagement support healthy cognitive ageing.",
    ],
    quiz: [
      {
        question: "Which statement about normal cognitive ageing is accurate?",
        options: [
          "All cognitive abilities decline identically for everyone",
          "Vocabulary and long-term knowledge often remain strong while processing speed may shift gradually",
          "Learning new skills is impossible after 45",
        ],
        correctIndex: 1,
        explanation: "Normal ageing often preserves vocabulary and wisdom while lifelong learning continues to support the brain.",
      },
      {
        question: "Which brain region benefits from balance-friendly movement and coordination?",
        options: ["Cerebellum", "Amygdala", "Prefrontal Cortex"],
        correctIndex: 0,
        explanation: "The cerebellum coordinates movement, posture, and balance.",
      },
    ],
  },
];

export function getLifeStageBySlug(
  slug: string
): LifeStageDefinition | undefined {
  return LIFE_STAGES.find((stage) => stage.slug === slug);
}
