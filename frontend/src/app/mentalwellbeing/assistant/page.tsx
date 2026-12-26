import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { connectToDatabase, isMongoUriConfigured } from "@/lib/mongodb";
import User from "@/models/User";
import { WellbeingAssistant } from "@/components/mentalwellbeing/WellbeingAssistant";

export const metadata: Metadata = {
  title: "AI Wellbeing Assistant",
  description:
    "Consent-gated supportive AI wellbeing companion powered by WellHer's secure server-side Groq integration.",
};

async function AssistantContent() {
  await connection();
  const dbConfigured = isMongoUriConfigured();
  let aiAssistantConsent = false;

  if (dbConfigured) {
    try {
      const session = await auth();
      const userId = session?.user?.id;
      if (userId) {
        await connectToDatabase();
        const user = await User.findById(userId).select("consent").lean();
        aiAssistantConsent = Boolean(user?.consent?.aiAssistantConsent);
      }
    } catch {
      aiAssistantConsent = false;
    }
  }

  return (
    <WellbeingAssistant
      aiAssistantConsent={aiAssistantConsent}
      dbConfigured={dbConfigured}
    />
  );
}

export default function MentalWellbeingAssistantPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-5" aria-busy="true">
          <div className="h-24 rounded-3xl bg-white/70 border border-[#F0DCE5] animate-pulse" />
          <div className="h-96 rounded-[2rem] bg-white/70 border border-[#F0DCE5] animate-pulse" />
        </div>
      }
    >
      <AssistantContent />
    </Suspense>
  );
}
