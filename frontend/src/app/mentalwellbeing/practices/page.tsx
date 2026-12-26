import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import mongoose from "mongoose";
import { auth } from "@/lib/auth";
import { connectToDatabase, isMongoUriConfigured } from "@/lib/mongodb";
import MentalWellbeingPractice from "@/models/mentalWellbeingPractice";
import { MindfulMomentsClient } from "@/components/mentalwellbeing/MindfulMomentsClient";
import type { PracticeSessionRecord } from "@/types/mentalWellbeing";

export const metadata: Metadata = {
  title: "Mindful Moments — Yoga, Meditation & Acupressure",
  description:
    "Explore gentle yoga flows, guided calming meditation with animated breathing, and an educational acupressure points guide.",
};

interface PracticesPageProps {
  searchParams: Promise<{ tab?: string }>;
}

async function PracticesContent({ searchParams }: PracticesPageProps) {
  await connection();
  const params = await searchParams;
  const rawTab = params.tab;
  const initialTab: "yoga" | "meditation" | "acupressure" =
    rawTab === "meditation" || rawTab === "acupressure" ? rawTab : "yoga";

  const dbConfigured = isMongoUriConfigured();
  let initialSessions: PracticeSessionRecord[] = [];

  if (dbConfigured) {
    try {
      const session = await auth();
      const userId = session?.user?.id;
      if (userId) {
        await connectToDatabase();
        const docs = await MentalWellbeingPractice.find({
          userId: new mongoose.Types.ObjectId(userId),
        })
          .sort({ completedAt: -1 })
          .limit(30)
          .lean();

        initialSessions = docs.map((doc) => ({
          id: doc._id.toString(),
          userId: doc.userId.toString(),
          category: doc.category,
          practiceKey: doc.practiceKey,
          title: doc.title,
          durationMinutes: doc.durationMinutes,
          completedAt: new Date(doc.completedAt).toISOString(),
        }));
      }
    } catch {
      // Keep practice library accessible even without DB connectivity.
    }
  }

  return (
    <MindfulMomentsClient
      initialTab={initialTab}
      initialSessions={initialSessions}
      dbConfigured={dbConfigured}
    />
  );
}

export default function MentalWellbeingPracticesPage({
  searchParams,
}: PracticesPageProps) {
  return (
    <Suspense
      fallback={
        <div className="space-y-5" aria-busy="true">
          <div className="h-24 rounded-3xl bg-white/70 border border-[#F0DCE5] animate-pulse" />
          <div className="h-96 rounded-[2rem] bg-white/70 border border-[#F0DCE5] animate-pulse" />
        </div>
      }
    >
      <PracticesContent searchParams={searchParams} />
    </Suspense>
  );
}
