import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { createMealPlanSchema } from "@/lib/validations/nutritech";
import MealPlan from "@/models/MealPlan";
import { toObjectId } from "@/lib/nutritech/summary";
import type { MealPlanSummaryDTO } from "@/lib/nutritech/meal-planner";

function serializeMealPlan(doc: {
  _id: { toString(): string };
  title: string;
  planType: "daily" | "weekly";
  lifeStage: MealPlanSummaryDTO["lifeStage"];
  budgetTier: MealPlanSummaryDTO["budgetTier"];
  dietaryTags: string[];
  notes: string;
  days: MealPlanSummaryDTO["days"];
  source: MealPlanSummaryDTO["source"];
  createdAt: Date;
  updatedAt: Date;
}): MealPlanSummaryDTO {
  return {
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
  };
}

export async function GET() {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    await connectToDatabase();
    const docs = await MealPlan.find({ userId: toObjectId(authCheck.userId) })
      .sort({ updatedAt: -1 })
      .limit(20)
      .lean();

    return jsonSuccess(
      { plans: docs.map(serializeMealPlan) },
      "Saved meal plans loaded"
    );
  } catch (error) {
    console.error("GET /api/nutritech/meal-plans error:", error);
    return jsonError("Unable to load saved meal plans right now.", 500);
  }
}

export async function POST(request: Request) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    const rawBody = await request.json();
    const parsed = createMealPlanSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message ?? "Invalid meal plan details.";
      return jsonError(firstIssue, 400);
    }

    await connectToDatabase();
    const created = await MealPlan.create({
      userId: toObjectId(authCheck.userId),
      ...parsed.data,
    });

    return jsonSuccess(
      { plan: serializeMealPlan(created) },
      "Meal plan saved to your account",
      201
    );
  } catch (error) {
    console.error("POST /api/nutritech/meal-plans error:", error);
    return jsonError("Unable to save this meal plan right now.", 500);
  }
}
