import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import mongoose from "mongoose";
import { auth } from "@/lib/auth";
import { connectToDatabase, isMongoUriConfigured } from "@/lib/mongodb";
import { serializeJournalEntry } from "@/lib/mentalwellbeing/analytics";
import MentalWellbeingJournal from "@/models/mentalWellbeingJournal";
import { JournalClient } from "@/components/mentalwellbeing/JournalClient";
import type { JournalEntryRecord } from "@/types/mentalWellbeing";

export const metadata: Metadata = {
  title: "Private Journal & Grounding",
  description:
    "Write private reflections with gentle prompts, search or filter by tags, and practice 5-4-3-2-1 grounding.",
};

async function JournalContent() {
  await connection();
  const dbConfigured = isMongoUriConfigured();
  let initialEntries: JournalEntryRecord[] = [];
  let initialTotal = 0;
  let initialTotalPages = 1;
  let initialTags: string[] = [];

  if (dbConfigured) {
    try {
      const session = await auth();
      const userId = session?.user?.id;
      if (userId) {
        await connectToDatabase();
        const userObjectId = new mongoose.Types.ObjectId(userId);
        const [docs, total, tags] = await Promise.all([
          MentalWellbeingJournal.find({ userId: userObjectId })
            .sort({ createdAt: -1 })
            .limit(8)
            .lean(),
          MentalWellbeingJournal.countDocuments({ userId: userObjectId }),
          MentalWellbeingJournal.distinct("tags", { userId: userObjectId }),
        ]);

        initialEntries = docs.map((doc) => serializeJournalEntry(doc));
        initialTotal = total;
        initialTotalPages = Math.max(1, Math.ceil(total / 8));
        initialTags = tags.filter(Boolean).sort();
      }
    } catch {
      // Keep UI accessible if DB or auth env is not configured locally.
    }
  }

  return (
    <JournalClient
      initialEntries={initialEntries}
      initialTotal={initialTotal}
      initialTotalPages={initialTotalPages}
      initialTags={initialTags}
      dbConfigured={dbConfigured}
    />
  );
}

export default function MentalWellbeingJournalPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-5" aria-busy="true">
          <div className="h-24 rounded-3xl bg-white/70 border border-[#F0DCE5] animate-pulse" />
          <div className="h-96 rounded-[1.75rem] bg-white/70 border border-[#F0DCE5] animate-pulse" />
        </div>
      }
    >
      <JournalContent />
    </Suspense>
  );
}
