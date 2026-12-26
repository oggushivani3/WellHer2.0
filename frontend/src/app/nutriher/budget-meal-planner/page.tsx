import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import MealPlan from "@/models/MealPlan";
import { getOrCreateNutritionProfile, toObjectId } from "@/lib/nutritech/summary";
import { getPreviewNutritionProfile } from "@/lib/nutriher/smart-life-stage";
import type { MealPlanSummaryDTO } from "@/lib/nutriher/budget-meal-planner";
import { NutriHerShell } from "@/components/nutriher/NutriHerShell";
import { MealPlannerClient } from "@/components/nutritech/MealPlannerClient";

export const metadata: Metadata = {
  title: "Smart Budget Meal Planner | NutriHer",
};

async function Content() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return (
      <NutriHerShell isPreview>
        <MealPlannerClient
          profile={getPreviewNutritionProfile()}
          initialPlans={[]}
          isPreview
        />
      </NutriHerShell>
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
    <NutriHerShell>
      <MealPlannerClient profile={profile} initialPlans={initialPlans} />
    </NutriHerShell>
  );
}

export default function BudgetMealPlannerPage() {
  return (
    <Suspense fallback={<div className="p-10 animate-pulse">Loading...</div>}>
      <Content />
    </Suspense>
  );
}
