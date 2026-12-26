import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { waterUpdateSchema } from "@/lib/validations/nutritech";
import DailyNutrition from "@/models/DailyNutrition";
import {
  getUserTimezone,
  recalculateUserStreak,
  serializeDailyNutrition,
  toObjectId,
} from "@/lib/nutritech/summary";

export async function PATCH(request: Request) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    const rawBody = await request.json();
    const parsed = waterUpdateSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message ?? "Invalid water intake value.";
      return jsonError(firstIssue, 400);
    }

    const { date, waterMl, deltaMl } = parsed.data;
    await connectToDatabase();
    const uid = toObjectId(authCheck.userId);

    const existing = await DailyNutrition.findOne({ userId: uid, date }).lean();
    const currentWater = existing?.waterMl ?? 0;
    const nextWaterRaw =
      typeof waterMl === "number" ? waterMl : currentWater + (deltaMl ?? 0);
    const nextWater = Math.min(8000, Math.max(0, Math.round(nextWaterRaw)));

    const updated = await DailyNutrition.findOneAndUpdate(
      { userId: uid, date },
      {
        $set: {
          waterMl: nextWater,
          lastActivityAt:
            nextWater > 0 || (existing?.entryCount ?? 0) > 0 ? new Date() : null,
        },
        $setOnInsert: {
          calories: 0,
          proteinG: 0,
          carbsG: 0,
          fatG: 0,
          fiberG: 0,
          sugarG: 0,
          sodiumMg: 0,
          ironMg: 0,
          calciumMg: 0,
          entryCount: 0,
          mealsLogged: [],
        },
      },
      { new: true, upsert: true }
    ).lean();

    const timezone = await getUserTimezone(authCheck.userId);
    const streak = await recalculateUserStreak(authCheck.userId, timezone);

    return jsonSuccess(
      { summary: serializeDailyNutrition(updated), streak },
      "Water intake updated"
    );
  } catch (error) {
    console.error("PATCH /api/nutritech/water error:", error);
    return jsonError("Unable to update water intake right now.", 500);
  }
}
