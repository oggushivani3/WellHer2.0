import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import MealPlan from "@/models/MealPlan";
import { getOrCreateNutritionProfile, toObjectId } from "@/lib/nutritech/summary";
import { getPreviewNutritionProfile } from "@/lib/nutritech/life-stage";
import type { MealPlanSummaryDTO } from "@/lib/nutritech/meal-planner";
import { NutriTechShell } from "@/components/nutritech/NutriTechShell";
import { MealPlannerClient } from "@/components/nutritech/MealPlannerClient";

export const metadata: Metadata = {
  title: "Meal Planner | NutriTech",
  description:
    "Daily and weekly meal templates, budget-friendly ingredient principles, smart substitutions, and pantry matcher.",
};

async function MealPlannerContent() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return (
      <NutriTechShell isPreview>
        <MealPlannerClient
          profile={getPreviewNutritionProfile()}
          initialPlans={[]}
          isPreview
        />
      </NutriTechShell>
    );
  }

  await connectToDatabase();
  const [profile, planDocs] = await Promise.all([
    getOrCreateNutritionProfile(userId),
    MealPlan.find({ userId: toObjectId(userId) })
      .sort({ updatedAt: -1 })
      .limit(20)
      .lean(),
  ]);

  const initialPlans: MealPlanSummaryDTO[] = planDocs.map((doc) => ({
    id: doc._id.toString(),
    title: doc.title,
    planType: doc.planType,
    lifeStage: doc.lifeStage,
    budgetTier: doc.budgetTier,
    dietaryTags: doc.dietaryTags ?? [],
    notes: doc.notes ?? "",
    days: doc.days ?? [],
    source: doc.source ?? "template",
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  }));

  return (
    <NutriTechShell>
      <MealPlannerClient profile={profile} initialPlans={initialPlans} />
    </NutriTechShell>
  );
}

export default function MealPlannerPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-pulse">
          <div className="h-44 rounded-[2rem] bg-sage-soft/60 border border-line" />
          <div className="h-72 rounded-[2rem] bg-surface border border-line" />
        </div>
      }
    >
      <MealPlannerContent />
    </Suspense>
  );
}
