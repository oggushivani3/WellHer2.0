import mongoose from "mongoose";
import { requireAuthSession } from "@/lib/auth-session";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import {
  connectToDatabase,
  DatabaseConfigurationError,
} from "@/lib/mongodb";
import {
  getDateKey,
  serializeStressRecord,
  summarizeStressRecords,
} from "@/lib/mentalwellbeing/analytics";
import { STRESS_LEVEL_OPTIONS } from "@/lib/mentalwellbeing/constants";
import { dateKeySchema, stressSchema } from "@/lib/validations/mentalWellbeing";
import MentalWellbeingStress from "@/models/mentalWellbeingStress";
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

    const docs = await MentalWellbeingStress.find(filter)
      .sort({ dateKey: -1 })
      .lean();

    const records = docs.map((doc) => serializeStressRecord(doc));
    const summary = summarizeStressRecords(records);

    return jsonSuccess(
      {
        todayKey,
        records,
        summary,
      },
      "Stress records loaded"
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/stress] GET failed: ${name}`);
    return jsonError("Unable to load stress records.", 500);
  }
}

export async function POST(request: Request) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = stressSchema.safeParse(rawBody);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Invalid stress reflection data.";
      return jsonError(message, 400);
    }

    await connectToDatabase();

    const user = await User.findById(authResult.userId).select("timezone").lean();
    const timezone = user?.timezone || "UTC";
    const dateKey = parsed.data.dateKey ?? getDateKey(new Date(), timezone);
    const userObjectId = new mongoose.Types.ObjectId(authResult.userId);
    const score =
      STRESS_LEVEL_OPTIONS.find((item) => item.value === parsed.data.level)
        ?.score ?? 2;

    const existing = await MentalWellbeingStress.findOne({
      userId: userObjectId,
      dateKey,
    });

    const saved = await MentalWellbeingStress.findOneAndUpdate(
      { userId: userObjectId, dateKey },
      {
        $set: {
          level: parsed.data.level,
          score,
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
      serializeStressRecord(saved),
      existing ? "Stress record updated" : "Stress record saved",
      existing ? 200 : 201
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/stress] POST failed: ${name}`);
    return jsonError("Unable to save stress record.", 500);
  }
}
