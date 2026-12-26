import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { getOrCreateNutritionProfile } from "@/lib/nutritech/summary";
import {
  buildPersonalizedHighlight,
  getPreviewNutritionProfile,
  suggestLifeStageFromDob,
} from "@/lib/nutriher/smart-life-stage";
import { NutriHerShell } from "@/components/nutriher/NutriHerShell";
import { LifeStageClient } from "@/components/nutritech/LifeStageClient";

export const metadata: Metadata = {
  title: "Smart Life-Stage Personalization | NutriHer",
};

async function Content() {
  const session = await auth();
  const userId = session?.user?.id;

  const isPreview = !userId;
  let profile = getPreviewNutritionProfile();
  let suggestedStage = null;
  let ageYears = null;

  if (userId) {
    await connectToDatabase();
    const [p, u] = await Promise.all([
      getOrCreateNutritionProfile(userId),
      User.findById(userId).select("dateOfBirth").lean(),
    ]);
    profile = p;
    const suggestion = suggestLifeStageFromDob(u?.dateOfBirth ?? null);
    suggestedStage = suggestion.suggestedStage;
    ageYears = suggestion.ageYears;
  }

  const highlight = buildPersonalizedHighlight(profile);

  return (
    <NutriHerShell isPreview={isPreview}>
      <div className="space-y-6">
        <div className="rounded-3xl border border-sage-border bg-sage-soft/55 p-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sage-dark">
            Feature 1 · Active Personalization Summary
          </p>
          <p className="font-display text-lg font-semibold text-ink">
            {highlight.headline}
          </p>
          <ul className="space-y-1 text-xs sm:text-sm text-ink-muted">
            {highlight.actionSteps.map((step) => (
              <li key={step}>• {step}</li>
            ))}
          </ul>
        </div>
        <LifeStageClient
          initialProfile={profile}
          suggestedStage={suggestedStage}
          ageYears={ageYears}
          isPreview={isPreview}
        />
      </div>
    </NutriHerShell>
  );
}

export default function SmartLifeStagePage() {
  return (
    <Suspense fallback={<div className="p-10 animate-pulse">Loading...</div>}>
      <Content />
    </Suspense>
  );
}
