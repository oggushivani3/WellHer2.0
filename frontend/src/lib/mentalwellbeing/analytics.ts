import { MOOD_SCORE_MAP } from "@/lib/mentalwellbeing/constants";
import type {
  JournalEntryRecord,
  MentalWellbeingInsightsData,
  MoodCheckInRecord,
  PracticeFrequencyItem,
  PracticeSessionRecord,
  SleepRecord,
  StressRecord,
  TrendPoint,
} from "@/types/mentalWellbeing";

/** Formats a Date into YYYY-MM-DD in the given IANA timezone (falls back to UTC). */
export function getDateKey(date: Date = new Date(), timeZone = "UTC"): string {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return formatter.format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function formatShortDateLabel(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  if (!year || !month || !day) return dateKey;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "UTC",
  }).format(dt);
}

/** Calculates consecutive check-in streak ending today (or yesterday if today not logged yet). */
export function calculateCheckInStreak(
  dateKeys: readonly string[],
  todayKey: string
): number {
  const uniqueDates = new Set(dateKeys);
  if (uniqueDates.size === 0) return 0;

  const parseUtc = (key: string) => {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  };

  const cursor = parseUtc(todayKey);
  if (!uniqueDates.has(todayKey)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    const yesterdayKey = cursor.toISOString().slice(0, 10);
    if (!uniqueDates.has(yesterdayKey)) return 0;
  }

  let streak = 0;
  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    if (!uniqueDates.has(key)) break;
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return streak;
}

export function buildOverviewTrend(
  checkIns: readonly MoodCheckInRecord[],
  sleepRecords: readonly SleepRecord[] = [],
  stressRecords: readonly StressRecord[] = []
): TrendPoint[] {
  const byDate = new Map<string, TrendPoint>();

  for (const entry of checkIns) {
    const existing = byDate.get(entry.dateKey) ?? {
      dateKey: entry.dateKey,
      label: formatShortDateLabel(entry.dateKey),
    };
    existing.moodScore = MOOD_SCORE_MAP[entry.mood];
    existing.stressScore = entry.stressLevel;
    existing.energyScore = entry.energyLevel;
    byDate.set(entry.dateKey, existing);
  }

  for (const sleep of sleepRecords) {
    const existing = byDate.get(sleep.dateKey) ?? {
      dateKey: sleep.dateKey,
      label: formatShortDateLabel(sleep.dateKey),
    };
    existing.sleepHours = Number((sleep.durationMinutes / 60).toFixed(1));
    existing.sleepQuality = sleep.qualityScore;
    byDate.set(sleep.dateKey, existing);
  }

  for (const stress of stressRecords) {
    const existing = byDate.get(stress.dateKey) ?? {
      dateKey: stress.dateKey,
      label: formatShortDateLabel(stress.dateKey),
    };
    existing.stressScore = stress.score;
    byDate.set(stress.dateKey, existing);
  }

  return Array.from(byDate.values()).sort((a, b) =>
    a.dateKey.localeCompare(b.dateKey)
  );
}

export function buildGentleSuggestion(
  todayCheckIn: MoodCheckInRecord | null,
  latestStress: StressRecord | null
): string {
  if (!todayCheckIn && !latestStress) {
    return "Start with a quick daily check-in to unlock personalised reflections and trends.";
  }

  if (latestStress?.level === "high" || (todayCheckIn?.stressLevel ?? 0) >= 4) {
    return "Your recent check-in reflects elevated stress. A gentle 3-minute breathing pause may help.";
  }

  if (todayCheckIn?.mood === "anxious" || todayCheckIn?.mood === "stressed") {
    return "Consider a short grounding exercise or calming meditation at your own pace.";
  }

  if (todayCheckIn?.mood === "sad") {
    return "Be kind to yourself today — a quiet journal note or reaching out to someone trusted can help.";
  }

  return "Checking in consistently helps you notice gentle patterns across mood, rest, and energy.";
}

export function formatDurationHours(minutes: number): string {
  const safeMinutes = Math.max(0, Math.round(minutes));
  const hours = Math.floor(safeMinutes / 60);
  const mins = safeMinutes % 60;
  return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
}

export interface MoodPatternSummary {
  totalCheckIns: number;
  dominantMood: MoodCheckInRecord["mood"] | null;
  averageMoodScore: number | null;
  averageStress: number | null;
  averageEnergy: number | null;
  moodCounts: Record<MoodCheckInRecord["mood"], number>;
}

export function summarizeMoodPatterns(
  checkIns: readonly MoodCheckInRecord[]
): MoodPatternSummary {
  const moodCounts: Record<MoodCheckInRecord["mood"], number> = {
    happy: 0,
    calm: 0,
    neutral: 0,
    sad: 0,
    stressed: 0,
    overwhelmed: 0,
    anxious: 0,
  };

  if (checkIns.length === 0) {
    return {
      totalCheckIns: 0,
      dominantMood: null,
      averageMoodScore: null,
      averageStress: null,
      averageEnergy: null,
      moodCounts,
    };
  }

  let moodSum = 0;
  let stressSum = 0;
  let energySum = 0;

  for (const entry of checkIns) {
    moodCounts[entry.mood] += 1;
    moodSum += MOOD_SCORE_MAP[entry.mood];
    stressSum += entry.stressLevel;
    energySum += entry.energyLevel;
  }

  let dominantMood: MoodCheckInRecord["mood"] | null = null;
  let maxCount = 0;
  for (const [mood, count] of Object.entries(moodCounts) as Array<
    [MoodCheckInRecord["mood"], number]
  >) {
    if (count > maxCount) {
      maxCount = count;
      dominantMood = mood;
    }
  }

  return {
    totalCheckIns: checkIns.length,
    dominantMood,
    averageMoodScore: Number((moodSum / checkIns.length).toFixed(1)),
    averageStress: Number((stressSum / checkIns.length).toFixed(1)),
    averageEnergy: Number((energySum / checkIns.length).toFixed(1)),
    moodCounts,
  };
}

export function buildDateRangeKeys(
  endDateKey: string,
  days: number
): string[] {
  const [y, m, d] = endDateKey.split("-").map(Number);
  const start = new Date(Date.UTC(y, m - 1, d));
  start.setUTCDate(start.getUTCDate() - Math.max(0, days - 1));

  const keys: string[] = [];
  for (let i = 0; i < days; i += 1) {
    keys.push(start.toISOString().slice(0, 10));
    start.setUTCDate(start.getUTCDate() + 1);
  }
  return keys;
}

export function serializeCheckIn(doc: {
  _id: { toString(): string };
  userId: { toString(): string };
  dateKey: string;
  mood: MoodCheckInRecord["mood"];
  stressLevel: number;
  energyLevel: number;
  mentalDemand?: MoodCheckInRecord["mentalDemand"];
  energyLabel?: MoodCheckInRecord["energyLabel"];
  sleepQualityLabel?: MoodCheckInRecord["sleepQualityLabel"];
  selectedActivities?: string[];
  tags?: string[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}): MoodCheckInRecord {
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    dateKey: doc.dateKey,
    mood: doc.mood,
    stressLevel: doc.stressLevel,
    energyLevel: doc.energyLevel,
    mentalDemand: doc.mentalDemand ?? null,
    energyLabel: doc.energyLabel ?? null,
    sleepQualityLabel: doc.sleepQualityLabel ?? null,
    selectedActivities: Array.isArray(doc.selectedActivities)
      ? doc.selectedActivities
      : [],
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    notes: doc.notes ?? "",
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

export function serializeSleepRecord(doc: {
  _id: { toString(): string };
  userId: { toString(): string };
  dateKey: string;
  bedtime: string;
  wakeTime: string;
  durationMinutes: number;
  qualityScore: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}): SleepRecord {
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    dateKey: doc.dateKey,
    bedtime: doc.bedtime,
    wakeTime: doc.wakeTime,
    durationMinutes: doc.durationMinutes,
    qualityScore: doc.qualityScore,
    notes: doc.notes ?? "",
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

export function serializeStressRecord(doc: {
  _id: { toString(): string };
  userId: { toString(): string };
  dateKey: string;
  level: StressRecord["level"];
  score: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}): StressRecord {
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    dateKey: doc.dateKey,
    level: doc.level,
    score: doc.score,
    notes: doc.notes ?? "",
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

export function computeSleepDurationMinutes(
  bedtime: string,
  wakeTime: string
): number {
  const [bH, bM] = bedtime.split(":").map(Number);
  const [wH, wM] = wakeTime.split(":").map(Number);
  if (
    Number.isNaN(bH) ||
    Number.isNaN(bM) ||
    Number.isNaN(wH) ||
    Number.isNaN(wM)
  ) {
    return 420;
  }
  const bedTotal = bH * 60 + bM;
  const wakeTotal = wH * 60 + wM;
  const diff =
    wakeTotal >= bedTotal ? wakeTotal - bedTotal : 24 * 60 - bedTotal + wakeTotal;
  return Math.min(1080, Math.max(30, diff));
}

export interface SleepSummary {
  totalLogs: number;
  averageDurationMinutes: number | null;
  averageQualityScore: number | null;
}

export function summarizeSleepRecords(
  records: readonly SleepRecord[]
): SleepSummary {
  if (records.length === 0) {
    return {
      totalLogs: 0,
      averageDurationMinutes: null,
      averageQualityScore: null,
    };
  }
  const totalDur = records.reduce((acc, r) => acc + r.durationMinutes, 0);
  const totalQual = records.reduce((acc, r) => acc + r.qualityScore, 0);
  return {
    totalLogs: records.length,
    averageDurationMinutes: Math.round(totalDur / records.length),
    averageQualityScore: Math.round(totalQual / records.length),
  };
}

export interface StressSummary {
  totalLogs: number;
  counts: Record<StressRecord["level"], number>;
  dominantLevel: StressRecord["level"] | null;
  averageScore: number | null;
}

export function summarizeStressRecords(
  records: readonly StressRecord[]
): StressSummary {
  const counts: Record<StressRecord["level"], number> = {
    low: 0,
    moderate: 0,
    high: 0,
  };
  if (records.length === 0) {
    return {
      totalLogs: 0,
      counts,
      dominantLevel: null,
      averageScore: null,
    };
  }
  let scoreSum = 0;
  for (const record of records) {
    counts[record.level] += 1;
    scoreSum += record.score;
  }
  let dominantLevel: StressRecord["level"] | null = null;
  let maxCount = 0;
  for (const [level, count] of Object.entries(counts) as Array<
    [StressRecord["level"], number]
  >) {
    if (count > maxCount) {
      maxCount = count;
      dominantLevel = level;
    }
  }
  return {
    totalLogs: records.length,
    counts,
    dominantLevel,
    averageScore: Number((scoreSum / records.length).toFixed(1)),
  };
}

export function serializePracticeSession(doc: {
  _id: { toString(): string };
  userId: { toString(): string };
  category: PracticeSessionRecord["category"];
  practiceKey: string;
  title: string;
  durationMinutes: number;
  completedAt: Date;
}): PracticeSessionRecord {
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    category: doc.category,
    practiceKey: doc.practiceKey,
    title: doc.title,
    durationMinutes: doc.durationMinutes,
    completedAt: new Date(doc.completedAt).toISOString(),
  };
}

export function summarizePracticeSessions(
  sessions: readonly PracticeSessionRecord[]
): {
  totalSessions: number;
  totalMinutes: number;
  topPractices: PracticeFrequencyItem[];
} {
  const byKey = new Map<string, PracticeFrequencyItem>();
  let totalMinutes = 0;

  for (const session of sessions) {
    totalMinutes += session.durationMinutes;
    const existing = byKey.get(session.practiceKey);
    if (existing) {
      existing.count += 1;
      existing.totalMinutes += session.durationMinutes;
    } else {
      byKey.set(session.practiceKey, {
        practiceKey: session.practiceKey,
        title: session.title,
        category: session.category,
        count: 1,
        totalMinutes: session.durationMinutes,
      });
    }
  }

  const topPractices = Array.from(byKey.values())
    .sort((a, b) => b.count - a.count || b.totalMinutes - a.totalMinutes)
    .slice(0, 6);

  return {
    totalSessions: sessions.length,
    totalMinutes,
    topPractices,
  };
}

export function buildInsightsPayload(params: {
  range: "7d" | "30d" | "custom";
  fromDateKey: string;
  toDateKey: string;
  todayKey: string;
  allCheckInDateKeys: readonly string[];
  checkIns: readonly MoodCheckInRecord[];
  sleepRecords: readonly SleepRecord[];
  stressRecords: readonly StressRecord[];
  practices: readonly PracticeSessionRecord[];
}): MentalWellbeingInsightsData {
  const moodSummary = summarizeMoodPatterns(params.checkIns);
  const sleepSummary = summarizeSleepRecords(params.sleepRecords);
  const stressSummary = summarizeStressRecords(params.stressRecords);
  const practiceAgg = summarizePracticeSessions(params.practices);
  const streakDays = calculateCheckInStreak(
    params.allCheckInDateKeys,
    params.todayKey
  );

  // Merge real records into chronological trend series without fabricating empty dates.
  const trendSeries = buildOverviewTrend(
    params.checkIns,
    params.sleepRecords,
    params.stressRecords
  );

  return {
    range: params.range,
    fromDateKey: params.fromDateKey,
    toDateKey: params.toDateKey,
    todayKey: params.todayKey,
    streakDays,
    moodSummary: {
      totalCheckIns: moodSummary.totalCheckIns,
      dominantMood: moodSummary.dominantMood,
      averageMoodScore: moodSummary.averageMoodScore,
      averageStress: moodSummary.averageStress,
      averageEnergy: moodSummary.averageEnergy,
    },
    sleepSummary,
    stressSummary,
    practiceSummary: {
      totalSessions: practiceAgg.totalSessions,
      totalMinutes: practiceAgg.totalMinutes,
      topPractices: practiceAgg.topPractices,
      recentSessions: params.practices.slice(0, 15),
    },
    trendSeries,
  };
}

export function serializeJournalEntry(doc: {
  _id: { toString(): string };
  userId: { toString(): string };
  title: string;
  content: string;
  tags?: string[];
  promptUsed?: string;
  createdAt: Date;
  updatedAt: Date;
}): JournalEntryRecord {
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    title: doc.title,
    content: doc.content,
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    promptUsed: doc.promptUsed ?? "",
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

