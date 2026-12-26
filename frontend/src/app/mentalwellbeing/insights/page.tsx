import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { connectToDatabase, isMongoUriConfigured } from "@/lib/mongodb";
import {
  buildDateRangeKeys,
  getDateKey,
} from "@/lib/mentalwellbeing/analytics";
import { queryUserInsights } from "@/lib/mentalwellbeing/insightsQuery";
import { WellnessInsights } from "@/components/mentalwellbeing/WellnessInsights";
import type { MentalWellbeingInsightsData } from "@/types/mentalWellbeing";

export const metadata: Metadata = {
  title: "Wellness Insights",
  description:
    "View real trends across your mood, stress, sleep, energy, check-in streaks, and completed practices.",
};

async function InsightsContent() {
  await connection();
  const dbConfigured = isMongoUriConfigured();
  const todayKey = getDateKey(new Date(), "UTC");
  const keys = buildDateRangeKeys(todayKey, 7);

  let initialData: MentalWellbeingInsightsData = {
    range: "7d",
    fromDateKey: keys[0] ?? todayKey,
    toDateKey: todayKey,
    todayKey,
    streakDays: 0,
    moodSummary: {
      totalCheckIns: 0,
      dominantMood: null,
      averageMoodScore: null,
      averageStress: null,
      averageEnergy: null,
    },
    sleepSummary: {
      totalLogs: 0,
      averageDurationMinutes: null,
      averageQualityScore: null,
    },
    stressSummary: {
      totalLogs: 0,
      counts: { low: 0, moderate: 0, high: 0 },
      dominantLevel: null,
      averageScore: null,
    },
    practiceSummary: {
      totalSessions: 0,
      totalMinutes: 0,
      topPractices: [],
      recentSessions: [],
    },
    trendSeries: [],
  };

  if (dbConfigured) {
    try {
      const session = await auth();
      const userId = session?.user?.id;
      if (userId) {
        await connectToDatabase();
        initialData = await queryUserInsights({ userId, range: "7d" });
      }
    } catch {
      // Keep page accessible with honest empty states when DB is unavailable.
    }
  }

  return (
    <WellnessInsights initialData={initialData} dbConfigured={dbConfigured} />
  );
}

export default function MentalWellbeingInsightsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-5" aria-busy="true">
          <div className="h-24 rounded-3xl bg-white/70 border border-[#F0DCE5] animate-pulse" />
          <div className="h-96 rounded-[1.75rem] bg-white/70 border border-[#F0DCE5] animate-pulse" />
        </div>
      }
    >
      <InsightsContent />
    </Suspense>
  );
}
