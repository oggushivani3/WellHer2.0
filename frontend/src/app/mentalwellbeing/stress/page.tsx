import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import mongoose from "mongoose";
import { auth } from "@/lib/auth";
import { connectToDatabase, isMongoUriConfigured } from "@/lib/mongodb";
import {
  getDateKey,
  serializeStressRecord,
} from "@/lib/mentalwellbeing/analytics";
import MentalWellbeingStress from "@/models/mentalWellbeingStress";
import User from "@/models/User";
import { StressTracker } from "@/components/mentalwellbeing/StressTracker";
import type { StressRecord } from "@/types/mentalWellbeing";

export const metadata: Metadata = {
  title: "Stress Wellness Monitor",
  description:
    "Reflect on daily stress levels, view weekly and monthly patterns, and jump into calming practices.",
};

async function StressContent() {
  await connection();
  const dbConfigured = isMongoUriConfigured();
  let timezone = "UTC";
  let initialRecords: StressRecord[] = [];

  if (dbConfigured) {
    try {
      const session = await auth();
      const userId = session?.user?.id;
      if (userId) {
        await connectToDatabase();
        const userObjectId = new mongoose.Types.ObjectId(userId);
        const [user, docs] = await Promise.all([
          User.findById(userId).select("timezone").lean(),
          MentalWellbeingStress.find({ userId: userObjectId })
            .sort({ dateKey: -1 })
            .limit(90)
            .lean(),
        ]);
        timezone = user?.timezone || "UTC";
        initialRecords = docs.map((doc) => serializeStressRecord(doc));
      }
    } catch {
      // Keep UI accessible if DB or auth env is not configured locally.
    }
  }

  const todayKey = getDateKey(new Date(), timezone);

  return (
    <StressTracker
      initialRecords={initialRecords}
      todayKey={todayKey}
      dbConfigured={dbConfigured}
    />
  );
}

export default function MentalWellbeingStressPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-5" aria-busy="true">
          <div className="h-24 rounded-3xl bg-white/70 border border-[#F0DCE5] animate-pulse" />
          <div className="h-96 rounded-[1.75rem] bg-white/70 border border-[#F0DCE5] animate-pulse" />
        </div>
      }
    >
      <StressContent />
    </Suspense>
  );
}
