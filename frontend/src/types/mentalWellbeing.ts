export type MoodType =
  | "happy"
  | "calm"
  | "neutral"
  | "sad"
  | "stressed"
  | "overwhelmed"
  | "anxious";

export type MentalDemandLevel = "light" | "moderate" | "very-demanding";
export type EnergyLabelLevel = "high" | "balanced" | "low";
export type SleepQualityLabel = "well" | "average" | "poorly";

export type StressLevel = "low" | "moderate" | "high";

export type PracticeCategory = "yoga" | "meditation" | "acupressure" | "breathing" | "grounding";

export type YogaDifficulty = "beginner" | "intermediate" | "advanced";

export type YogaFocusTag = "relaxation" | "gentle-stretching" | "flexibility" | "sleep";

export type AcupressureRegion = "hand" | "wrist" | "arm" | "head" | "foot";

export interface MoodCheckInRecord {
  id: string;
  userId: string;
  dateKey: string; // YYYY-MM-DD in user's timezone
  mood: MoodType;
  stressLevel: number; // 1–5
  energyLevel: number; // 1–5
  mentalDemand?: MentalDemandLevel | null;
  energyLabel?: EnergyLabelLevel | null;
  sleepQualityLabel?: SleepQualityLabel | null;
  selectedActivities?: string[];
  tags: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface JournalEntryRecord {
  id: string;
  userId: string;
  title: string;
  content: string;
  tags: string[];
  promptUsed: string;
  createdAt: string;
  updatedAt: string;
}

export interface PracticeSessionRecord {
  id: string;
  userId: string;
  category: PracticeCategory;
  practiceKey: string;
  title: string;
  durationMinutes: number;
  completedAt: string;
}

export interface SleepRecord {
  id: string;
  userId: string;
  dateKey: string; // YYYY-MM-DD
  bedtime: string; // HH:mm
  wakeTime: string; // HH:mm
  durationMinutes: number;
  qualityScore: number; // 1–100
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface StressRecord {
  id: string;
  userId: string;
  dateKey: string; // YYYY-MM-DD
  level: StressLevel;
  score: number; // 1 (low) | 2 (moderate) | 3 (high) for chart plotting
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrendPoint {
  dateKey: string;
  label: string;
  moodScore?: number | null;
  stressScore?: number | null;
  energyScore?: number | null;
  sleepHours?: number | null;
  sleepQuality?: number | null;
}

export interface MentalWellbeingOverview {
  userName: string;
  hasData: boolean;
  dbConfigured: boolean;
  aiAssistantConsent: boolean;
  healthDataConsent: boolean;
  todayCheckIn: MoodCheckInRecord | null;
  latestSleep: SleepRecord | null;
  latestStress: StressRecord | null;
  recentPracticeCount: number;
  journalCount: number;
  checkInStreakDays: number;
  moodTrend: TrendPoint[];
  gentleSuggestion: string;
}

export interface WellbeingTip {
  id: string;
  title: string;
  summary: string;
  category: "mindfulness" | "mood" | "sleep" | "stress" | "yoga" | "acupressure";
  href: string;
}

export interface YogaAsanaDefinition {
  key: string;
  name: string;
  sanskritName: string;
  shortDescription: string;
  durationMinutes: number;
  difficulty: YogaDifficulty;
  focusTags: YogaFocusTag[];
  purpose: string;
  imagePath?: string;
  steps: string[];
  breathingGuidance: string;
  safetyPrecautions: string[];
  beginnerModifications: string[];
}

export interface MeditationSessionDefinition {
  key: string;
  title: string;
  description: string;
  durationMinutes: number;
  category: "guided" | "breathing" | "mindfulness" | "relaxation" | "short";
  steps: string[];
  imagePath: string;
}

export interface AcupressurePointDefinition {
  key: string;
  name: string;
  designation: string;
  region: AcupressureRegion;
  shortLocation: string;
  locationDescription: string;
  traditionalContext: string;
  generalWellnessTags: string[];
  gentleGuidance: string;
  safetyNote: string;
  imagePath: string;
}

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  safetyTriggered?: boolean;
  createdAt: string;
}

export interface CrisisHelpline {
  name: string;
  number: string;
  availability: string;
  description: string;
  officialSource: string;
}

export interface PracticeFrequencyItem {
  practiceKey: string;
  title: string;
  category: PracticeCategory;
  count: number;
  totalMinutes: number;
}

export interface MentalWellbeingInsightsData {
  range: "7d" | "30d" | "custom";
  fromDateKey: string;
  toDateKey: string;
  todayKey: string;
  streakDays: number;
  moodSummary: {
    totalCheckIns: number;
    dominantMood: MoodType | null;
    averageMoodScore: number | null;
    averageStress: number | null;
    averageEnergy: number | null;
  };
  sleepSummary: {
    totalLogs: number;
    averageDurationMinutes: number | null;
    averageQualityScore: number | null;
  };
  stressSummary: {
    totalLogs: number;
    counts: Record<StressLevel, number>;
    dominantLevel: StressLevel | null;
    averageScore: number | null;
  };
  practiceSummary: {
    totalSessions: number;
    totalMinutes: number;
    topPractices: PracticeFrequencyItem[];
    recentSessions: PracticeSessionRecord[];
  };
  trendSeries: TrendPoint[];
}
