import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  getDailyTrackerBundle,
  getPreviewTrackerBundle,
} from "@/lib/nutritech/summary";
import { NutriTechShell } from "@/components/nutritech/NutriTechShell";
import { NutriTechOverview } from "@/components/nutritech/NutriTechOverview";

export const metadata: Metadata = {
  title: "NutriTech",
  description:
    "Daily nutrition overview, meal logging, hydration tracking, and gentle streaks inside WellHer.",
};

async function NutriTechOverviewContent() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return (
      <NutriTechShell isPreview>
        <NutriTechOverview initialBundle={getPreviewTrackerBundle()} />
      </NutriTechShell>
    );
  }

  await connectToDatabase();
  const bundle = await getDailyTrackerBundle(userId);
  return (
    <NutriTechShell>
      <NutriTechOverview initialBundle={bundle} />
    </NutriTechShell>
  );
}

export default function NutriTechPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-pulse">
          <div className="h-44 rounded-[2rem] bg-sage-soft/60 border border-line" />
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-7 h-64 rounded-[2rem] bg-surface border border-line" />
            <div className="xl:col-span-5 h-64 rounded-[2rem] bg-surface border border-line" />
          </div>
        </div>
      }
    >
      <NutriTechOverviewContent />
    </Suspense>
  );
}
