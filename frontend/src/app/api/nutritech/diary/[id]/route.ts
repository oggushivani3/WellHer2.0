import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { updateFoodLogSchema } from "@/lib/validations/nutritech";
import FoodLog from "@/models/FoodLog";
import { scaleNutrientSnapshot } from "@/lib/nutritech/calculations";
import {
  getUserTimezone,
  recalculateDailyNutrition,
  recalculateUserStreak,
  serializeFoodLog,
  toObjectId,
} from "@/lib/nutritech/summary";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return jsonError("Invalid food log ID.", 400);
    }

    const rawBody = await request.json();
    const parsed = updateFoodLogSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message ?? "Please check the updated entry values.";
      return jsonError(firstIssue, 400);
    }

    await connectToDatabase();
    const uid = toObjectId(authCheck.userId);
    const existing = await FoodLog.findOne({
      _id: new mongoose.Types.ObjectId(id),
      userId: uid,
    });

    if (!existing) {
      return jsonError("Food log entry not found.", 404);
    }

    if (parsed.data.mealType) {
      existing.mealType = parsed.data.mealType;
    }
    if (typeof parsed.data.notes === "string") {
      existing.notes = parsed.data.notes;
    }
    if (typeof parsed.data.quantity === "number") {
      const prevQty = existing.quantity > 0 ? existing.quantity : 1;
      const baseGrams = existing.servingGrams / prevQty;
      existing.quantity = parsed.data.quantity;
      existing.servingGrams = Math.max(1, Math.round(baseGrams * parsed.data.quantity));
      existing.nutrientSnapshot = scaleNutrientSnapshot(
        existing.perServingSnapshot,
        parsed.data.quantity
      );
    }

    await existing.save();

    const timezone = await getUserTimezone(authCheck.userId);
    const summary = await recalculateDailyNutrition(authCheck.userId, existing.date);
    const streak = await recalculateUserStreak(authCheck.userId, timezone);

    return jsonSuccess(
      { log: serializeFoodLog(existing), summary, streak },
      "Food log updated"
    );
  } catch (error) {
    console.error("PATCH /api/nutritech/diary/[id] error:", error);
    return jsonError("Unable to update this food entry right now.", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return jsonError("Invalid food log ID.", 400);
    }

    await connectToDatabase();
    const uid = toObjectId(authCheck.userId);
    const deleted = await FoodLog.findOneAndDelete({
      _id: new mongoose.Types.ObjectId(id),
      userId: uid,
    }).lean();

    if (!deleted) {
      return jsonError("Food log entry not found.", 404);
    }

    const timezone = await getUserTimezone(authCheck.userId);
    const summary = await recalculateDailyNutrition(authCheck.userId, deleted.date);
    const streak = await recalculateUserStreak(authCheck.userId, timezone);

    return jsonSuccess(
      { deletedId: id, summary, streak },
      "Food log removed"
    );
  } catch (error) {
    console.error("DELETE /api/nutritech/diary/[id] error:", error);
    return jsonError("Unable to remove this food entry right now.", 500);
  }
}
