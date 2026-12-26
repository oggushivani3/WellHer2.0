import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  getDailyTrackerBundle,
  getPreviewTrackerBundle,
} from "@/lib/nutritech/summary";
import { isValidDateKey } from "@/lib/nutritech/dates";
import { NutriTechShell } from "@/components/nutritech/NutriTechShell";
import { FoodDiaryClient } from "@/components/nutritech/FoodDiaryClient";

export const metadata: Metadata = {
  title: "Food Diary | NutriTech",
  description: "Log daily meals, snacks, and custom foods privately in WellHer.",
};

interface DiaryPageProps {
  searchParams: Promise<{ date?: string }>;
}

async function FoodDiaryContent({ searchParams }: DiaryPageProps) {
  const session = await auth();
  const userId = session?.user?.id;
  const params = await searchParams;
  const requestedDate =
    params.date && isValidDateKey(params.date) ? params.date : undefined;

  if (!userId) {
    return (
      <NutriTechShell isPreview>
        <FoodDiaryClient initialBundle={getPreviewTrackerBundle(requestedDate)} />
      </NutriTechShell>
    );
  }

  await connectToDatabase();
  const bundle = await getDailyTrackerBundle(userId, requestedDate);
  return (
    <NutriTechShell>
      <FoodDiaryClient initialBundle={bundle} />
    </NutriTechShell>
  );
}

export default function FoodDiaryPage({ searchParams }: DiaryPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-4 animate-pulse">
          <div className="h-44 rounded-[2rem] bg-surface border border-line" />
          <div className="h-28 rounded-3xl bg-surface border border-line" />
          <div className="h-28 rounded-3xl bg-surface border border-line" />
        </div>
      }
    >
      <FoodDiaryContent searchParams={searchParams} />
    </Suspense>
  );
}
