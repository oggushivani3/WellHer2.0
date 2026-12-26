import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  getDailyTrackerBundle,
  getPreviewTrackerBundle,
} from "@/lib/nutritech/summary";
import { buildWeeklyReport } from "@/lib/nutriher/weekly-report";
import { NutriHerShell } from "@/components/nutriher/NutriHerShell";
import { WeeklyReportClient } from "@/components/nutriher/WeeklyReportClient";

export const metadata: Metadata = {
  title: "Weekly Nutrition Intelligence Report | NutriHer",
};

async function Content() {
  const session = await auth();
  const userId = session?.user?.id;
  let bundle = getPreviewTrackerBundle();

  if (userId) {
    await connectToDatabase();
    bundle = await getDailyTrackerBundle(userId);
  }

  const report = buildWeeklyReport(
    bundle.recentDays,
    bundle.targets,
    bundle.streak
  );

  return (
    <NutriHerShell isPreview={!userId}>
      <WeeklyReportClient report={report} isPreview={!userId} />
    </NutriHerShell>
  );
}

export default function WeeklyReportPage() {
  return (
    <Suspense fallback={<div className="p-10 animate-pulse">Loading...</div>}>
      <Content />
    </Suspense>
  );
}
