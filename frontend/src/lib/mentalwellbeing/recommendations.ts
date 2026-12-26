import type {
  EnergyLabelLevel,
  MentalDemandLevel,
  MoodType,
  SleepQualityLabel,
} from "@/types/mentalWellbeing";

export interface StressReliefActivity {
  key: "yoga" | "meditation" | "breathing" | "acupressure" | "journaling";
  emoji: string;
  name: string;
  duration: string;
  shortDescription: string;
  imagePath: string;
  href: string;
  accentClass: string;
}

export const STRESS_RELIEF_ACTIVITIES: readonly StressReliefActivity[] = [
  {
    key: "yoga",
    emoji: "🧘",
    name: "Yoga",
    duration: "5–15 min",
    shortDescription:
      "Guided beginner-friendly yoga poses with calm illustrations and timer.",
    imagePath: "/mentalwellbeing/yoga-sukhasana.jpg",
    href: "/mentalwellbeing/practices?tab=yoga",
    accentClass: "border-[#E9D4EC] bg-[#FAF3FC]",
  },
  {
    key: "meditation",
    emoji: "🪷",
    name: "Meditation",
    duration: "5–10 min",
    shortDescription:
      "Quiet guided meditation sessions to settle thoughts at your own pace.",
    imagePath: "/mentalwellbeing/mindful-meditation-preview.jpg",
    href: "/mentalwellbeing/practices?tab=meditation",
    accentClass: "border-[#F0D5E4] bg-[#FDF4F9]",
  },
  {
    key: "breathing",
    emoji: "🌬️",
    name: "Breathing",
    duration: "2–4 min",
    shortDescription:
      "Animated inhale-hold-exhale breathing pacer to help slow down gently.",
    imagePath: "/mentalwellbeing/hero-meditation.jpg",
    href: "/mentalwellbeing/practices?tab=meditation",
    accentClass: "border-[#E4D6EE] bg-[#F7F1FC]",
  },
  {
    key: "acupressure",
    emoji: "✋",
    name: "Acupressure",
    duration: "3–5 min",
    shortDescription:
      "Educational acupressure point guide with clear diagrams and safety notes.",
    imagePath: "/mentalwellbeing/mindful-acupressure-preview.jpg",
    href: "/mentalwellbeing/practices?tab=acupressure",
    accentClass: "border-[#EED7C4] bg-[#FCF5EF]",
  },
  {
    key: "journaling",
    emoji: "📔",
    name: "Journaling",
    duration: "5–10 min",
    shortDescription:
      "Private daily reflection prompts and 5-4-3-2-1 sensory grounding.",
    imagePath: "/mentalwellbeing/mindful-yoga-preview.jpg",
    href: "/mentalwellbeing/journal",
    accentClass: "border-[#F0D6E4] bg-[#FFF6FA]",
  },
];

export interface RecommendedActivityItem {
  key: StressReliefActivity["key"];
  label: string;
  reason: string;
  href: string;
}

export function getRecommendedActivities(params: {
  mood: MoodType | null;
  mentalDemand?: MentalDemandLevel | null;
  energyLabel?: EnergyLabelLevel | null;
  sleepQualityLabel?: SleepQualityLabel | null;
}): RecommendedActivityItem[] {
  const { mood, mentalDemand, energyLabel, sleepQualityLabel } = params;
  const items: RecommendedActivityItem[] = [];
  const add = (item: RecommendedActivityItem) => {
    if (!items.some((existing) => existing.key === item.key && existing.label === item.label)) {
      items.push(item);
    }
  };

  if (mood === "happy") {
    add({
      key: "journaling",
      label: "Gratitude Journaling & Positive Reflection",
      reason: "Capture what went well today in your private journal.",
      href: "/mentalwellbeing/journal",
    });
  } else if (mood === "calm") {
    add({
      key: "meditation",
      label: "Mindfulness Session",
      reason: "Sustain your steady, unhurried pace with a short mindfulness pause.",
      href: "/mentalwellbeing/practices?tab=meditation",
    });
    add({
      key: "yoga",
      label: "Gentle Yoga Flow",
      reason: "Pair calm energy with light, comfortable stretching.",
      href: "/mentalwellbeing/practices?tab=yoga",
    });
  } else if (mood === "sad") {
    add({
      key: "journaling",
      label: "Gentle Journaling",
      reason: "Put thoughts on paper privately without pressure.",
      href: "/mentalwellbeing/journal",
    });
    add({
      key: "meditation",
      label: "Calming Meditation",
      reason: "A quiet self-kindness pause at your own pace.",
      href: "/mentalwellbeing/practices?tab=meditation",
    });
  } else if (mood === "overwhelmed" || mood === "stressed") {
    add({
      key: "breathing",
      label: "Guided Breathing (4-4-6)",
      reason: "Slow, gentle exhales to step back from a busy moment.",
      href: "/mentalwellbeing/practices?tab=meditation",
    });
    add({
      key: "journaling",
      label: "5-4-3-2-1 Grounding",
      reason: "Anchor attention in your surroundings one sense at a time.",
      href: "/mentalwellbeing/journal",
    });
  } else if (mood === "anxious") {
    add({
      key: "breathing",
      label: "Gentle Breathing",
      reason: "Steady inhale-hold-exhale pacing with visual guidance.",
      href: "/mentalwellbeing/practices?tab=meditation",
    });
    add({
      key: "meditation",
      label: "Mindfulness & Calming Pause",
      reason: "Quiet present-moment anchor without audio autoplay.",
      href: "/mentalwellbeing/practices?tab=meditation",
    });
  }

  // Context-aware additions (self-reported indicators, never a diagnosis)
  if (mentalDemand === "very-demanding") {
    add({
      key: "breathing",
      label: "2-Minute Breathing Reset",
      reason: "Helpful after a mentally demanding day.",
      href: "/mentalwellbeing/practices?tab=meditation",
    });
  }
  if (energyLabel === "low") {
    add({
      key: "yoga",
      label: "Restorative Gentle Yoga (Balasana / Savasana)",
      reason: "Low-effort poses suited for low energy.",
      href: "/mentalwellbeing/practices?tab=yoga",
    });
  }
  if (sleepQualityLabel === "poorly") {
    add({
      key: "meditation",
      label: "Calm Evening Unwind Meditation",
      reason: "Supports a gentler wind-down after poor sleep.",
      href: "/mentalwellbeing/practices?tab=meditation",
    });
  }

  if (items.length === 0) {
    add({
      key: "breathing",
      label: "Guided Breathing",
      reason: "A short, calm pause anytime.",
      href: "/mentalwellbeing/practices?tab=meditation",
    });
  }

  return items.slice(0, 4);
}
