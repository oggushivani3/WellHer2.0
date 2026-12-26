import mongoose from "mongoose";
import { requireAuthSession } from "@/lib/auth-session";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import {
  connectToDatabase,
  DatabaseConfigurationError,
} from "@/lib/mongodb";
import {
  calculateCheckInStreak,
  getDateKey,
  serializeCheckIn,
  summarizeMoodPatterns,
} from "@/lib/mentalwellbeing/analytics";
import { checkInSchema, dateKeySchema } from "@/lib/validations/mentalWellbeing";
import MentalWellbeingCheckIn from "@/models/mentalWellbeingCheckIn";
import User from "@/models/User";

export async function GET(request: Request) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  try {
    await connectToDatabase();

    const user = await User.findById(authResult.userId).select("timezone").lean();
    const timezone = user?.timezone || "UTC";
    const todayKey = getDateKey(new Date(), timezone);

    const { searchParams } = new URL(request.url);
    const fromParam = searchParams.get("from");
    const toParam = searchParams.get("to");
    const daysParam = Number(searchParams.get("days") || "90");

    const filter: Record<string, unknown> = {
      userId: new mongoose.Types.ObjectId(authResult.userId),
    };

    if (fromParam && toParam) {
      const fromCheck = dateKeySchema.safeParse(fromParam);
      const toCheck = dateKeySchema.safeParse(toParam);
      if (!fromCheck.success || !toCheck.success) {
        return jsonError("Invalid date range filter.", 400);
      }
      filter.dateKey = { $gte: fromCheck.data, $lte: toCheck.data };
    } else {
      const boundedDays = Number.isFinite(daysParam)
        ? Math.min(365, Math.max(1, Math.floor(daysParam)))
        : 90;
      const start = new Date();
      start.setUTCDate(start.getUTCDate() - boundedDays);
      filter.dateKey = { $gte: getDateKey(start, timezone) };
    }

    const docs = await MentalWellbeingCheckIn.find(filter)
      .sort({ dateKey: -1 })
      .lean();

    const checkIns = docs.map((doc) => serializeCheckIn(doc));
    const allDateKeys = docs.map((doc) => doc.dateKey);
    const streakDays = calculateCheckInStreak(allDateKeys, todayKey);
    const summary = summarizeMoodPatterns(checkIns);
    const todayCheckIn =
      checkIns.find((entry) => entry.dateKey === todayKey) ?? null;

    return jsonSuccess(
      {
        todayKey,
        timezone,
        todayCheckIn,
        checkIns,
        streakDays,
        summary,
      },
      "Mood check-ins loaded"
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/check-ins] GET failed: ${name}`);
    return jsonError("Unable to load mood check-ins.", 500);
  }
}

export async function POST(request: Request) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = checkInSchema.safeParse(rawBody);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Invalid check-in data.";
      return jsonError(message, 400);
    }

    await connectToDatabase();

    const user = await User.findById(authResult.userId).select("timezone").lean();
    const timezone = user?.timezone || "UTC";
    const dateKey = parsed.data.dateKey ?? getDateKey(new Date(), timezone);
    const userObjectId = new mongoose.Types.ObjectId(authResult.userId);

    const uniqueTags = Array.from(
      new Set(parsed.data.tags.map((tag) => tag.trim()).filter(Boolean))
    );
    const uniqueActivities = Array.from(
      new Set(
        parsed.data.selectedActivities.map((act) => act.trim()).filter(Boolean)
      )
    );

    const existing = await MentalWellbeingCheckIn.findOne({
      userId: userObjectId,
      dateKey,
    });

    const saved = await MentalWellbeingCheckIn.findOneAndUpdate(
      { userId: userObjectId, dateKey },
      {
        $set: {
          mood: parsed.data.mood,
          stressLevel: parsed.data.stressLevel,
          energyLevel: parsed.data.energyLevel,
          mentalDemand: parsed.data.mentalDemand ?? null,
          energyLabel: parsed.data.energyLabel ?? null,
          sleepQualityLabel: parsed.data.sleepQualityLabel ?? null,
          selectedActivities: uniqueActivities,
          tags: uniqueTags,
          notes: parsed.data.notes,
        },
        $setOnInsert: {
          userId: userObjectId,
          dateKey,
        },
      },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return jsonSuccess(
      serializeCheckIn(saved),
      existing ? "Mood check-in updated" : "Mood check-in saved",
      existing ? 200 : 201
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/check-ins] POST failed: ${name}`);
    return jsonError("Unable to save mood check-in.", 500);
  }
}
