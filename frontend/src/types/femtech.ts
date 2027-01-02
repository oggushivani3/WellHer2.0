export interface CyclePeriodEntry {
  id: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  createdAt?: string;
  updatedAt?: string;
}

export interface CycleRecordPayload {
  startDate: string;
  endDate: string;
}

export interface CycleRecordsListData {
  records: CyclePeriodEntry[];
}

export interface CycleRecordItemData {
  record: CyclePeriodEntry;
}

export interface CycleRecordDeleteData {
  id: string;
  deleted: boolean;
}

export const SYMPTOM_CATEGORIES = [
  "Cramps",
  "Headache",
  "Fatigue",
  "Bloating",
  "Mood changes",
  "Acne",
  "Back pain",
  "Breast tenderness",
  "Nausea",
  "Other",
] as const;

export type SymptomCategory = (typeof SYMPTOM_CATEGORIES)[number];

export const SYMPTOM_SEVERITIES = ["Mild", "Moderate", "Severe"] as const;

export type SymptomSeverity = (typeof SYMPTOM_SEVERITIES)[number];

export const MAX_SYMPTOM_NOTES_LENGTH = 500;

export interface SymptomJournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  symptoms: SymptomCategory[];
  severity: SymptomSeverity;
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SymptomJournalPayload {
  date: string;
  symptoms: SymptomCategory[];
  severity: SymptomSeverity;
  notes?: string;
}

export interface SymptomEntriesListData {
  entries: SymptomJournalEntry[];
}

export interface SymptomEntryItemData {
  entry: SymptomJournalEntry;
}

export interface SymptomEntryDeleteData {
  id: string;
  deleted: boolean;
}

export interface InsightsCycleInMonth {
  id: string;
  startDate: string;
  endDate: string;
  periodDurationDays: number;
  startsInSelectedMonth: boolean;
}

export interface InsightsCycleInterval {
  id: string;
  fromStartDate: string;
  toStartDate: string;
  periodDurationDays: number;
  cycleLengthDays: number | null;
  includedInAverage: boolean;
  touchesSelectedMonth: boolean;
}

export interface InsightsSymptomFrequencyItem {
  symptom: SymptomCategory;
  count: number;
  percentageOfEntries: number;
}

export interface InsightsSeverityStat {
  severity: SymptomSeverity;
  count: number;
  percentage: number;
}

export interface InsightsMonthlyTrendPoint {
  month: string; // YYYY-MM
  entryCount: number;
  symptomTagCount: number;
  isSelectedMonth: boolean;
}

export interface InsightsSymptomDelta {
  symptom: SymptomCategory;
  currentCount: number;
  previousCount: number;
  delta: number;
}

export interface InsightsMonthComparison {
  previousMonth: string; // YYYY-MM
  hasEnoughData: boolean;
  currentEntryCount: number;
  previousEntryCount: number;
  entryCountDelta: number;
  categoryChanges: InsightsSymptomDelta[];
}

export interface MonthlyInsightsData {
  month: string; // YYYY-MM
  previousMonth: string; // YYYY-MM
  nextMonth: string; // YYYY-MM
  cycleSummary: {
    periodsInMonth: InsightsCycleInMonth[];
    recordedCyclesInMonth: number;
    totalRecordedCycles: number;
    averagePeriodDurationInMonthDays: number | null;
    recordedCycleLengthsInMonth: number[];
    validIntervalCountOverall: number;
    excludedGapCountOverall: number;
    averageCycleLengthDays: number | null;
    cycleHistory: InsightsCycleInterval[];
  };
  symptomSummary: {
    totalEntriesInMonth: number;
    totalSymptomTagsInMonth: number;
    mostFrequentSymptoms: InsightsSymptomFrequencyItem[];
    frequencyBySymptom: InsightsSymptomFrequencyItem[];
    severityDistribution: InsightsSeverityStat[];
    monthlyTrend: InsightsMonthlyTrendPoint[];
    monthComparison: InsightsMonthComparison;
  };
}

export const EXPLORE_LANGUAGE_CODES = [
  "en",
  "te",
  "hi",
  "ta",
  "kn",
  "ml",
  "mr",
] as const;

export type ExploreLanguageCode = (typeof EXPLORE_LANGUAGE_CODES)[number];

export const EXPLORE_LANGUAGES: Array<{
  code: ExploreLanguageCode;
  nativeName: string;
  englishName: string;
}> = [
  { code: "en", nativeName: "English", englishName: "English" },
  { code: "te", nativeName: "తెలుగు", englishName: "Telugu" },
  { code: "hi", nativeName: "हिन्दी", englishName: "Hindi" },
  { code: "ta", nativeName: "தமிழ்", englishName: "Tamil" },
  { code: "kn", nativeName: "ಕನ್ನಡ", englishName: "Kannada" },
  { code: "ml", nativeName: "മലയാളം", englishName: "Malayalam" },
  { code: "mr", nativeName: "मराठी", englishName: "Marathi" },
];

export const EXPLORE_PHASE_IDS = [
  "phase:menstrual",
  "phase:follicular",
  "phase:ovulation",
  "phase:luteal",
] as const;

export const EXPLORE_HORMONE_IDS = [
  "hormone:estrogen",
  "hormone:progesterone",
  "hormone:fsh",
  "hormone:lh",
] as const;

export const EXPLORE_MYTH_IDS = [
  "myth:irregular-cycles",
  "myth:day-14-ovulation",
  "myth:severe-pain-normal",
  "myth:static-hormones",
  "myth:period-pregnancy",
  "myth:app-measures-hormones",
] as const;

export const EXPLORE_FACT_IDS = [
  "fact:day-one-count",
  "fact:brain-ovary-signals",
  "fact:progesterone-temp",
  "fact:typical-volume",
  "fact:stress-rhythm",
  "fact:notes-help-care",
] as const;

export const EXPLORE_TOPIC_IDS = [
  ...EXPLORE_PHASE_IDS,
  ...EXPLORE_HORMONE_IDS,
  ...EXPLORE_MYTH_IDS,
  ...EXPLORE_FACT_IDS,
] as const;

export type ExplorePhaseTopicId = (typeof EXPLORE_PHASE_IDS)[number];
export type ExploreHormoneTopicId = (typeof EXPLORE_HORMONE_IDS)[number];
export type ExploreMythTopicId = (typeof EXPLORE_MYTH_IDS)[number];
export type ExploreFactTopicId = (typeof EXPLORE_FACT_IDS)[number];
export type ExploreTopicId = (typeof EXPLORE_TOPIC_IDS)[number];

export interface ExploreLearningProgress {
  preferredLanguage: ExploreLanguageCode;
  savedTopicIds: ExploreTopicId[];
  recentTopicIds: ExploreTopicId[];
  continueTopicId: ExploreTopicId | null;
  updatedAt?: string;
}

export interface ExploreProgressData {
  progress: ExploreLearningProgress;
}

export const HEALTH_REPORT_MIME_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
] as const;

export type HealthReportMimeType = (typeof HEALTH_REPORT_MIME_TYPES)[number];

export type HealthReportLabStatus =
  | "high"
  | "low"
  | "within-range"
  | "undetermined";

export interface HealthReportLabItem {
  testName: string;
  value: string;
  unit: string;
  referenceRange: string;
  status: HealthReportLabStatus;
  rawLine: string;
}

export type HealthReportExtractionStatus =
  | "extracted"
  | "no-text-found"
  | "image-requires-vision-ai"
  | "unsupported";

export type HealthReportAiStatus =
  | "explained"
  | "not-configured"
  | "no-text"
  | "error";

export interface HealthReportSummary {
  id: string;
  title: string;
  reportDate: string | null; // YYYY-MM-DD or null
  originalFileName: string;
  mimeType: HealthReportMimeType;
  fileSizeBytes: number;
  extractionStatus: HealthReportExtractionStatus;
  extractedCount: number;
  aiStatus: HealthReportAiStatus;
  createdAt: string;
  updatedAt: string;
}

export interface HealthReportDetail extends HealthReportSummary {
  notes: string;
  extractedText: string;
  parsedItems: HealthReportLabItem[];
  aiExplanation: string;
  aiProvider: "groq" | "xai-grok" | "none";
}

export interface HealthReportsListData {
  reports: HealthReportSummary[];
  aiConfigured: boolean;
}

export interface HealthReportDetailData {
  report: HealthReportDetail;
  aiConfigured: boolean;
}

export interface HealthReportDeleteData {
  id: string;
  deleted: boolean;
}
