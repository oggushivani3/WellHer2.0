import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { getOrCreateNutritionProfile } from "@/lib/nutritech/summary";
import {
  getPreviewNutritionProfile,
  suggestLifeStageFromDob,
} from "@/lib/nutritech/life-stage";
import { NutriTechShell } from "@/components/nutritech/NutriTechShell";
import { LifeStageClient } from "@/components/nutritech/LifeStageClient";

export const metadata: Metadata = {
  title: "Life-Stage Care | NutriTech",
  description:
    "Confirm your life stage, dietary preferences, allergies, and gentle nutrition focus areas in WellHer.",
};

async function LifeStageContent() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return (
      <NutriTechShell isPreview>
        <LifeStageClient
          initialProfile={getPreviewNutritionProfile()}
          suggestedStage={null}
          ageYears={null}
          isPreview
        />
      </NutriTechShell>
    );
  }

  await connectToDatabase();
  const [profile, userDoc] = await Promise.all([
    getOrCreateNutritionProfile(userId),
    User.findById(userId).select("dateOfBirth").lean(),
  ]);
  const { suggestedStage, ageYears } = suggestLifeStageFromDob(
    userDoc?.dateOfBirth ?? null
  );

  return (
    <NutriTechShell>
      <LifeStageClient
        initialProfile={profile}
        suggestedStage={suggestedStage}
        ageYears={ageYears}
      />
    </NutriTechShell>
  );
}

export default function LifeStagePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-pulse">
          <div className="h-40 rounded-[2rem] bg-sage-soft/60 border border-line" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-28 rounded-3xl bg-surface border border-line" />
            ))}
          </div>
        </div>
      }
    >
      <LifeStageContent />
    </Suspense>
  );
}
