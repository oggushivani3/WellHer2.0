import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import DailyNutrition from "@/models/DailyNutrition";
import {
  getDailyTrackerBundle,
  getPreviewTrackerBundle,
  getUserTimezone,
  toObjectId,
} from "@/lib/nutritech/summary";
import { getDateKeyInTimezone } from "@/lib/nutritech/dates";
import { buildWeeklyReport } from "@/lib/nutriher/weekly-report";
import { NutriTechShell } from "@/components/nutritech/NutriTechShell";
import { DailyTrackerClient } from "@/components/nutritech/DailyTrackerClient";
import type {
  CalendarDayCell,
  TrackerTab,
} from "@/components/nutriher/WeeklyReportClient";

export const metadata: Metadata = {
  title: "Nutrition Tracker | NutriHer",
  description:
    "Track daily hydration and nutrition targets alongside weekly trend reports and your 30-day monthly calendar inside NutriHer.",
};

function buildLast30DateKeys(todayKey: string): string[] {
  const [y, m, d] = todayKey.split("-").map(Number);
  const base = Date.UTC(y, m - 1, d);
  const keys: string[] = [];
  for (let i = 29; i >= 0; i--) {
    const dt = new Date(base - i * 86_400_000);
    const yy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(dt.getUTCDate()).padStart(2, "0");
    keys.push(`${yy}-${mm}-${dd}`);
  }
  return keys;
}

function normalizeTab(raw?: string): TrackerTab {
  if (raw === "weekly" || raw === "monthly") return raw;
  return "daily";
}

interface NutritionTrackerPageProps {
  searchParams: Promise<{ tab?: string }>;
}

async function NutritionTrackerContent({ searchParams }: NutritionTrackerPageProps) {
  const params = await searchParams;
  const initialTab = normalizeTab(params.tab);
  const session = await auth();
  const userId = session?.user?.id;

  let bundle = getPreviewTrackerBundle();
  let todayKey = bundle.date;
  const docMap = new Map<
    string,
    { calories: number; waterMl: number; entryCount: number }
  >();

  if (userId) {
    await connectToDatabase();
    const [loadedBundle, timezone] = await Promise.all([
      getDailyTrackerBundle(userId),
      getUserTimezone(userId),
    ]);
    bundle = loadedBundle;
    todayKey = getDateKeyInTimezone(timezone);
    const dateKeys = buildLast30DateKeys(todayKey);

    const docs = await DailyNutrition.find({
      userId: toObjectId(userId),
      date: { $gte: dateKeys[0], $lte: todayKey },
    })
      .select("date calories waterMl entryCount")
      .lean();

    for (const doc of docs) {
      docMap.set(doc.date, {
        calories: doc.calories ?? 0,
        waterMl: doc.waterMl ?? 0,
        entryCount: doc.entryCount ?? 0,
      });
    }
  }

  const dateKeys = buildLast30DateKeys(todayKey);
  const calendarDays: CalendarDayCell[] = dateKeys.map((date) => {
    const row = docMap.get(date);
    const calories = row?.calories ?? 0;
    const waterMl = row?.waterMl ?? 0;
    const entryCount = row?.entryCount ?? 0;
    const target = bundle.targets.dailyCalorieTarget;

    let status: CalendarDayCell["status"] = "empty";
    if (entryCount > 0 || waterMl > 0) {
      status =
        calories >= target * 0.65 && calories <= target * 1.25
          ? "balanced"
          : "light";
    }

    return {
      date,
      dayNum: date.slice(8),
      monthShort: new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
        month: "short",
      }),
      calories,
      waterMl,
      entryCount,
      status,
    };
  });

  const report = buildWeeklyReport(
    bundle.recentDays,
    bundle.targets,
    bundle.streak
  );

  return (
    <NutriTechShell isPreview={!userId}>
      <DailyTrackerClient
        initialBundle={bundle}
        report={report}
        calendarDays={calendarDays}
        initialTab={initialTab}
        isPreview={!userId}
      />
    </NutriTechShell>
  );
}

export default function DailyTrackerPage({
  searchParams,
}: NutritionTrackerPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-pulse">
          <div className="h-32 rounded-[2rem] bg-surface border border-line" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-80 rounded-[2rem] bg-surface border border-line" />
            <div className="h-80 rounded-[2rem] bg-surface border border-line" />
          </div>
        </div>
      }
    >
      <NutritionTrackerContent searchParams={searchParams} />
    </Suspense>
  );
}
