import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  getDailyTrackerBundle,
  getPreviewTrackerBundle,
} from "@/lib/nutritech/summary";
import { NutriTechShell } from "@/components/nutritech/NutriTechShell";
import { DailyTrackerClient } from "@/components/nutritech/DailyTrackerClient";

export const metadata: Metadata = {
  title: "Daily Tracker | NutriTech",
  description:
    "Track daily hydration and customize your NutriTech nutrition starting guides.",
};

async function DailyTrackerContent() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return (
      <NutriTechShell isPreview>
        <DailyTrackerClient initialBundle={getPreviewTrackerBundle()} />
      </NutriTechShell>
    );
  }

  await connectToDatabase();
  const bundle = await getDailyTrackerBundle(userId);
  return (
    <NutriTechShell>
      <DailyTrackerClient initialBundle={bundle} />
    </NutriTechShell>
  );
}

export default function DailyTrackerPage() {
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
      <DailyTrackerContent />
    </Suspense>
  );
}
