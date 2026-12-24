import mongoose from "mongoose";
import { requireAuthSession } from "@/lib/auth-session";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import {
  connectToDatabase,
  DatabaseConfigurationError,
} from "@/lib/mongodb";
import {
  getDateKey,
  serializeSleepRecord,
  summarizeSleepRecords,
} from "@/lib/mentalwellbeing/analytics";
import { dateKeySchema, sleepSchema } from "@/lib/validations/mentalWellbeing";
import MentalWellbeingSleep from "@/models/mentalWellbeingSleep";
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

    const docs = await MentalWellbeingSleep.find(filter)
      .sort({ dateKey: -1 })
      .lean();

    const records = docs.map((doc) => serializeSleepRecord(doc));
    const summary = summarizeSleepRecords(records);

    return jsonSuccess(
      {
        todayKey,
        records,
        summary,
      },
      "Sleep records loaded"
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/sleep] GET failed: ${name}`);
    return jsonError("Unable to load sleep records.", 500);
  }
}

export async function POST(request: Request) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = sleepSchema.safeParse(rawBody);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Invalid sleep data.";
      return jsonError(message, 400);
    }

    await connectToDatabase();

    const user = await User.findById(authResult.userId).select("timezone").lean();
    const timezone = user?.timezone || "UTC";
    const dateKey = parsed.data.dateKey ?? getDateKey(new Date(), timezone);
    const userObjectId = new mongoose.Types.ObjectId(authResult.userId);

    const existing = await MentalWellbeingSleep.findOne({
      userId: userObjectId,
      dateKey,
    });

    const saved = await MentalWellbeingSleep.findOneAndUpdate(
      { userId: userObjectId, dateKey },
      {
        $set: {
          bedtime: parsed.data.bedtime,
          wakeTime: parsed.data.wakeTime,
          durationMinutes: parsed.data.durationMinutes,
          qualityScore: parsed.data.qualityScore,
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
      serializeSleepRecord(saved),
      existing ? "Sleep record updated" : "Sleep record saved",
      existing ? 200 : 201
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/sleep] POST failed: ${name}`);
    return jsonError("Unable to save sleep record.", 500);
  }
}
