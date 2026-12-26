import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { getOrCreateNutritionProfile } from "@/lib/nutritech/summary";
import { getPreviewNutritionProfile } from "@/lib/nutriher/smart-life-stage";
import { isGrokConfigured } from "@/lib/nutriher/grok";
import { NutriHerShell } from "@/components/nutriher/NutriHerShell";
import { AiCompanionClient } from "@/components/nutriher/AiCompanionClient";

export const metadata: Metadata = {
  title: "AI Nutrition Companion | NutriHer",
};

async function Content() {
  const session = await auth();
  const userId = session?.user?.id;
  let profile = getPreviewNutritionProfile();

  if (userId) {
    await connectToDatabase();
    profile = await getOrCreateNutritionProfile(userId);
  }

  return (
    <NutriHerShell isPreview={!userId}>
      <AiCompanionClient
        lifeStage={profile.lifeStage}
        cuisinePreference={profile.cuisinePreference}
        grokConfigured={isGrokConfigured()}
        isPreview={!userId}
      />
    </NutriHerShell>
  );
}

export default function AiCompanionPage() {
  return (
    <Suspense fallback={<div className="p-10 animate-pulse">Loading...</div>}>
      <Content />
    </Suspense>
  );
}
