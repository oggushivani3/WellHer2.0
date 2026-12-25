import type {
  MoodType,
  StressLevel,
  WellbeingTip,
} from "@/types/mentalWellbeing";

export const MOOD_OPTIONS: ReadonlyArray<{
  value: MoodType;
  label: string;
  emoji: string;
  score: number;
  chipClass: string;
  activeClass: string;
  dotColor: string;
}> = [
  {
    value: "happy",
    label: "Happy",
    emoji: "😊",
    score: 5,
    chipClass: "bg-[#FFF6DA] border-[#F0D998] text-[#6B5013]",
    activeClass: "ring-2 ring-[#C9A34E] bg-[#FFF1C4]",
    dotColor: "#D8AD4C",
  },
  {
    value: "calm",
    label: "Calm",
    emoji: "😌",
    score: 4,
    chipClass: "bg-[#F3ECFB] border-[#DCCBF0] text-[#4E2F6B]",
    activeClass: "ring-2 ring-[#9B72C4] bg-[#EADFF8]",
    dotColor: "#9B72C4",
  },
  {
    value: "neutral",
    label: "Neutral",
    emoji: "😐",
    score: 3,
    chipClass: "bg-[#F5F1EE] border-[#DFD5CE] text-[#5B4D48]",
    activeClass: "ring-2 ring-[#A9958B] bg-[#ECE4DE]",
    dotColor: "#A9958B",
  },
  {
    value: "sad",
    label: "Sad",
    emoji: "😔",
    score: 2,
    chipClass: "bg-[#E9F0FC] border-[#C8D9F5] text-[#2F4B7A]",
    activeClass: "ring-2 ring-[#6D93CE] bg-[#DCE7FA]",
    dotColor: "#6D93CE",
  },
  {
    value: "stressed",
    label: "Stressed",
    emoji: "😣",
    score: 1.5,
    chipClass: "bg-[#FDEBF1] border-[#F3C8D7] text-[#7F304B]",
    activeClass: "ring-2 ring-[#D36C90] bg-[#FADBE6]",
    dotColor: "#D36C90",
  },
  {
    value: "anxious",
    label: "Anxious",
    emoji: "😟",
    score: 1,
    chipClass: "bg-[#F2E9F7] border-[#D8C2E6] text-[#5C3174]",
    activeClass: "ring-2 ring-[#8E56AE] bg-[#E8D8F2]",
    dotColor: "#8E56AE",
  },
];

export const MOOD_SCORE_MAP: Record<MoodType, number> = {
  happy: 5,
  calm: 4,
  neutral: 3,
  sad: 2,
  stressed: 1.5,
  overwhelmed: 1.5,
  anxious: 1,
};

export const STRESS_LEVEL_OPTIONS: ReadonlyArray<{
  value: StressLevel;
  label: string;
  score: number;
  description: string;
}> = [
  {
    value: "low",
    label: "Low",
    score: 1,
    description: "Manageable pace and mostly settled energy.",
  },
  {
    value: "moderate",
    label: "Moderate",
    score: 2,
    description: "Noticeable demands — a short pause may help.",
  },
  {
    value: "high",
    label: "High",
    score: 3,
    description: "Feeling stretched — consider slowing down gently.",
  },
];

export const EMOTION_TAG_SUGGESTIONS: readonly string[] = [
  "Grateful",
  "Overwhelmed",
  "Hopeful",
  "Tired",
  "Focused",
  "Restless",
  "Supported",
  "Reflective",
  "Overthinking",
  "Grounded",
];

export const DASHBOARD_PREVIEW_TABS = [
  {
    key: "yoga",
    label: "Yoga",
    duration: "5–15 mins",
    caption: "Stress Relief Yoga",
    imagePath: "/mentalwellbeing/mindful-yoga-preview.jpg",
    href: "/mentalwellbeing/practices?tab=yoga",
  },
  {
    key: "meditation",
    label: "Meditation",
    duration: "5–10 mins",
    caption: "Calming Meditation",
    imagePath: "/mentalwellbeing/mindful-meditation-preview.jpg",
    href: "/mentalwellbeing/practices?tab=meditation",
  },
  {
    key: "acupressure",
    label: "Acupressure",
    duration: "Guide",
    caption: "Traditional Points Guide",
    imagePath: "/mentalwellbeing/mindful-acupressure-preview.jpg",
    href: "/mentalwellbeing/practices?tab=acupressure",
  },
] as const;

export const MENTAL_WELLBEING_SEARCH_ITEMS: readonly WellbeingTip[] = [
  {
    id: "mood-check-in",
    title: "HERMind Daily Mood Check-In",
    summary: "Log your mood, stress, energy, and optional notes.",
    category: "mood",
    href: "/mentalwellbeing/check-in",
  },
  {
    id: "yoga-library",
    title: "Gentle Yoga for Stress Relief",
    summary: "Explore Sukhasana, Balasana, Cat-Cow, Viparita Karani, and Savasana.",
    category: "yoga",
    href: "/mentalwellbeing/practices?tab=yoga",
  },
  {
    id: "meditation-breathing",
    title: "Calming Meditation & Guided Breathing",
    summary: "Interactive countdown timer and GSAP inhale-hold-exhale pacer.",
    category: "mindfulness",
    href: "/mentalwellbeing/practices?tab=meditation",
  },
  {
    id: "acupressure-guide",
    title: "Educational Acupressure Points Guide",
    summary: "Traditional context and safety guidance by body region.",
    category: "acupressure",
    href: "/mentalwellbeing/practices?tab=acupressure",
  },
  {
    id: "sleep-tracker",
    title: "Sleep Wellness Tracker",
    summary: "Track bedtime, wake time, duration, quality, and sleep hygiene tips.",
    category: "sleep",
    href: "/mentalwellbeing/sleep",
  },
  {
    id: "stress-monitor",
    title: "Stress Wellness Monitor",
    summary: "Daily stress reflection, trends, and calming activity links.",
    category: "stress",
    href: "/mentalwellbeing/stress",
  },
  {
    id: "wellness-insights",
    title: "Personalised Wellness Insights",
    summary: "Recharts trends for mood, stress, sleep, and energy.",
    category: "mood",
    href: "/mentalwellbeing/insights",
  },
  {
    id: "private-journal",
    title: "Private Journal & 5-4-3-2-1 Grounding",
    summary: "Reflective writing prompts and calm sensory grounding.",
    category: "mindfulness",
    href: "/mentalwellbeing/journal",
  },
  {
    id: "ai-assistant",
    title: "AI Wellbeing Assistant",
    summary: "Supportive general self-care suggestions with consent controls.",
    category: "mindfulness",
    href: "/mentalwellbeing/assistant",
  },
  {
    id: "resources-safety",
    title: "Resources, Helplines & Safety",
    summary: "Educational guides and verified professional support contacts.",
    category: "stress",
    href: "/mentalwellbeing/resources",
  },
];

export const REMINDER_SUGGESTIONS: ReadonlyArray<{
  id: string;
  title: string;
  cadence: string;
  href: string;
}> = [
  {
    id: "daily-mood",
    title: "Daily HERMind check-in",
    cadence: "Suggested every evening",
    href: "/mentalwellbeing/check-in",
  },
  {
    id: "breathing-pause",
    title: "2-minute breathing pause",
    cadence: "Between busy sessions",
    href: "/mentalwellbeing/practices?tab=meditation",
  },
  {
    id: "sleep-log",
    title: "Log last night's sleep",
    cadence: "Suggested each morning",
    href: "/mentalwellbeing/sleep",
  },
];
