import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { createFoodLogSchema } from "@/lib/validations/nutritech";
import FoodItem from "@/models/FoodItem";
import FoodLog from "@/models/FoodLog";
import { scaleNutrientSnapshot } from "@/lib/nutritech/calculations";
import { getDateKeyInTimezone, isValidDateKey } from "@/lib/nutritech/dates";
import {
  getDailyTrackerBundle,
  getUserTimezone,
  recalculateDailyNutrition,
  recalculateUserStreak,
  serializeFoodLog,
  toObjectId,
} from "@/lib/nutritech/summary";
import type { NutrientSnapshot } from "@/types/nutrition";

export async function GET(request: Request) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const requestedDate = searchParams.get("date")?.trim();

    if (requestedDate && !isValidDateKey(requestedDate)) {
      return jsonError("Date must use YYYY-MM-DD format.", 400);
    }

    const bundle = await getDailyTrackerBundle(
      authCheck.userId,
      requestedDate || undefined
    );
    return jsonSuccess(bundle, "Food diary loaded");
  } catch (error) {
    console.error("GET /api/nutritech/diary error:", error);
    return jsonError("Unable to load your food diary right now.", 500);
  }
}

export async function POST(request: Request) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    const rawBody = await request.json();
    const parsed = createFoodLogSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message ?? "Please check your meal entry details.";
      return jsonError(firstIssue, 400);
    }

    const { date, mealType, foodItemId, quantity, notes } = parsed.data;
    if (!mongoose.Types.ObjectId.isValid(foodItemId)) {
      return jsonError("Invalid food item reference.", 400);
    }

    await connectToDatabase();
    const uid = toObjectId(authCheck.userId);

    // Ensure user can only log starter foods or their own custom foods
    const foodDoc = await FoodItem.findOne({
      _id: new mongoose.Types.ObjectId(foodItemId),
      $or: [{ isStarter: true }, { createdByUserId: uid }],
    }).lean();

    if (!foodDoc) {
      return jsonError("Food item not found.", 404);
    }

    const perServingSnapshot: NutrientSnapshot = {
      calories: foodDoc.calories,
      proteinG: foodDoc.proteinG,
      carbsG: foodDoc.carbsG,
      fatG: foodDoc.fatG,
      fiberG: foodDoc.fiberG ?? 0,
      sugarG: foodDoc.sugarG ?? 0,
      sodiumMg: foodDoc.sodiumMg ?? 0,
      ironMg: foodDoc.ironMg ?? 0,
      calciumMg: foodDoc.calciumMg ?? 0,
    };

    const nutrientSnapshot = scaleNutrientSnapshot(perServingSnapshot, quantity);

    const createdLog = await FoodLog.create({
      userId: uid,
      date,
      mealType,
      foodItemId: foodDoc._id,
      foodName: foodDoc.name,
      quantity,
      servingLabel: foodDoc.servingLabel,
      servingGrams: Math.round(foodDoc.servingGrams * quantity),
      nutrientSnapshot,
      perServingSnapshot,
      notes,
      loggedAt: new Date(),
    });

    const timezone = await getUserTimezone(authCheck.userId);
    const summary = await recalculateDailyNutrition(authCheck.userId, date);
    const streak = await recalculateUserStreak(authCheck.userId, timezone);

    return jsonSuccess(
      {
        log: serializeFoodLog(createdLog),
        summary,
        streak,
        todayDate: getDateKeyInTimezone(timezone),
      },
      "Food logged to your diary",
      201
    );
  } catch (error) {
    console.error("POST /api/nutritech/diary error:", error);
    return jsonError("Unable to log this meal right now.", 500);
  }
}
