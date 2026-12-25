import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import mongoose from "mongoose";
import { auth } from "@/lib/auth";
import { connectToDatabase, isMongoUriConfigured } from "@/lib/mongodb";
import { getDateKey, serializeCheckIn } from "@/lib/mentalwellbeing/analytics";
import { moodTypeSchema } from "@/lib/validations/mentalWellbeing";
import MentalWellbeingCheckIn from "@/models/mentalWellbeingCheckIn";
import User from "@/models/User";
import { MoodCheckInForm } from "@/components/mentalwellbeing/MoodCheckInForm";
import type { MoodCheckInRecord, MoodType } from "@/types/mentalWellbeing";

export const metadata: Metadata = {
  title: "HERMind Mood Check-In",
  description:
    "Log your daily mood, energy, and stress, view weekly and monthly trends, and get optional gentle self-care suggestions.",
};

interface CheckInPageProps {
  searchParams: Promise<{ mood?: string }>;
}

async function CheckInContent({ searchParams }: CheckInPageProps) {
  await connection();
  const params = await searchParams;
  const moodCheck = moodTypeSchema.safeParse(params.mood);
  const initialMood: MoodType | null = moodCheck.success ? moodCheck.data : null;

  const dbConfigured = isMongoUriConfigured();
  let timezone = "UTC";
  let aiAssistantConsent = false;
  let initialCheckIns: MoodCheckInRecord[] = [];

  if (dbConfigured) {
    try {
      const session = await auth();
      const userId = session?.user?.id;
      if (userId) {
        await connectToDatabase();
        const userObjectId = new mongoose.Types.ObjectId(userId);
        const [user, docs] = await Promise.all([
          User.findById(userId).select("timezone consent").lean(),
          MentalWellbeingCheckIn.find({ userId: userObjectId })
            .sort({ dateKey: -1 })
            .limit(120)
            .lean(),
        ]);
        timezone = user?.timezone || "UTC";
        aiAssistantConsent = Boolean(user?.consent?.aiAssistantConsent);
        initialCheckIns = docs.map((doc) => serializeCheckIn(doc));
      }
    } catch {
      // Keep UI accessible if DB or auth env is not configured locally.
    }
  }

  const todayKey = getDateKey(new Date(), timezone);

  return (
    <MoodCheckInForm
      initialCheckIns={initialCheckIns}
      todayKey={todayKey}
      initialMood={initialMood}
      aiAssistantConsent={aiAssistantConsent}
      dbConfigured={dbConfigured}
    />
  );
}

export default function MentalWellbeingCheckInPage({
  searchParams,
}: CheckInPageProps) {
  return (
    <Suspense
      fallback={
        <div className="space-y-5" aria-busy="true">
          <div className="h-24 rounded-3xl bg-white/70 border border-[#F0DCE5] animate-pulse" />
          <div className="h-[460px] rounded-[1.75rem] bg-white/70 border border-[#F0DCE5] animate-pulse" />
        </div>
      }
    >
      <CheckInContent searchParams={searchParams} />
    </Suspense>
  );
}
