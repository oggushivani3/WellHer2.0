import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import MentalWellbeingCheckIn from "@/models/mentalWellbeingCheckIn";
import MentalWellbeingSleep from "@/models/mentalWellbeingSleep";
import {
  getDailyTrackerBundle,
  getPreviewTrackerBundle,
  toObjectId,
} from "@/lib/nutritech/summary";
import {
  buildMoodNutritionInsights,
  mergeConnectedWellbeingAndNutrition,
  type ConnectedMoodRecord,
  type ConnectedSleepRecord,
} from "@/lib/nutriher/nutrition-mood-connection";
import { NutriHerShell } from "@/components/nutriher/NutriHerShell";
import { MoodConnectionClient } from "@/components/nutriher/MoodConnectionClient";

export const metadata: Metadata = {
  title: "Nutrition & Mood Connection | NutriHer",
  description:
    "Connected directly to WellHer's Mental Wellbeing check-ins with mood-based nourishing food suggestions.",
};

async function Content() {
  const session = await auth();
  const userId = session?.user?.id;
  let bundle = getPreviewTrackerBundle();
  let moodLogs: ConnectedMoodRecord[] = [];
  let sleepLogs: ConnectedSleepRecord[] = [];

  if (userId) {
    await connectToDatabase();
    bundle = await getDailyTrackerBundle(userId);
    const uid = toObjectId(userId);
    const startDate = bundle.recentDays[0]?.date ?? bundle.date;

    // Read-only query against Developer 3's Mental Wellbeing collections
    const [mwCheckIns, mwSleeps] = await Promise.all([
      MentalWellbeingCheckIn.find({
        userId: uid,
        dateKey: { $gte: startDate, $lte: bundle.date },
      })
        .sort({ dateKey: -1 })
        .lean(),
      MentalWellbeingSleep.find({
        userId: uid,
        dateKey: { $gte: startDate, $lte: bundle.date },
      })
        .sort({ dateKey: -1 })
        .lean(),
    ]);

    moodLogs = mwCheckIns.map((c) => ({
      date: c.dateKey,
      mood: c.mood,
      energyLevel: c.energyLevel,
      stressLevel: c.stressLevel,
    }));
    sleepLogs = mwSleeps.map((s) => ({
      date: s.dateKey,
      sleepHours: s.durationMinutes / 60,
      qualityScore: s.qualityScore,
    }));
  }

  const latest = moodLogs[0] ?? null;
  const rows = mergeConnectedWellbeingAndNutrition(
    bundle.recentDays,
    moodLogs,
    sleepLogs
  );
  const insights = buildMoodNutritionInsights(rows);

  return (
    <NutriHerShell isPreview={!userId}>
      <MoodConnectionClient
        latestMood={latest?.mood ?? null}
        latestMoodDate={latest?.date ?? null}
        initialRows={rows}
        initialInsights={insights}
        isPreview={!userId}
      />
    </NutriHerShell>
  );
}

export default function NutritionMoodConnectionPage() {
  return (
    <Suspense fallback={<div className="p-10 animate-pulse">Loading...</div>}>
      <Content />
    </Suspense>
  );
}
