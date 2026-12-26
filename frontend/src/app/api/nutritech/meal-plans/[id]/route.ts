import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { updateMealPlanSchema } from "@/lib/validations/nutritech";
import MealPlan from "@/models/MealPlan";
import { toObjectId } from "@/lib/nutritech/summary";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return jsonError("Invalid meal plan ID.", 400);
    }

    const rawBody = await request.json();
    const parsed = updateMealPlanSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message ?? "Invalid meal plan update.";
      return jsonError(firstIssue, 400);
    }

    await connectToDatabase();
    const updated = await MealPlan.findOneAndUpdate(
      { _id: new mongoose.Types.ObjectId(id), userId: toObjectId(authCheck.userId) },
      { $set: parsed.data },
      { new: true }
    ).lean();

    if (!updated) {
      return jsonError("Meal plan not found.", 404);
    }

    return jsonSuccess(
      {
        plan: {
          id: updated._id.toString(),
          title: updated.title,
          planType: updated.planType,
          lifeStage: updated.lifeStage,
          budgetTier: updated.budgetTier,
          dietaryTags: updated.dietaryTags ?? [],
          notes: updated.notes ?? "",
          days: updated.days ?? [],
          source: updated.source ?? "template",
          createdAt: new Date(updated.createdAt).toISOString(),
          updatedAt: new Date(updated.updatedAt).toISOString(),
        },
      },
      "Meal plan updated"
    );
  } catch (error) {
    console.error("PATCH /api/nutritech/meal-plans/[id] error:", error);
    return jsonError("Unable to update meal plan right now.", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return jsonError("Invalid meal plan ID.", 400);
    }

    await connectToDatabase();
    const deleted = await MealPlan.findOneAndDelete({
      _id: new mongoose.Types.ObjectId(id),
      userId: toObjectId(authCheck.userId),
    }).lean();

    if (!deleted) {
      return jsonError("Meal plan not found.", 404);
    }

    return jsonSuccess({ deletedId: id }, "Meal plan removed");
  } catch (error) {
    console.error("DELETE /api/nutritech/meal-plans/[id] error:", error);
    return jsonError("Unable to delete meal plan right now.", 500);
  }
}
