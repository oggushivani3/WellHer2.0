import mongoose from "mongoose";
import { requireAuthSession } from "@/lib/auth-session";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import {
  connectToDatabase,
  DatabaseConfigurationError,
} from "@/lib/mongodb";
import { practiceSessionSchema } from "@/lib/validations/mentalWellbeing";
import MentalWellbeingPractice from "@/models/mentalWellbeingPractice";
import type { PracticeSessionRecord } from "@/types/mentalWellbeing";

function serializePractice(doc: {
  _id: { toString(): string };
  userId: { toString(): string };
  category: PracticeSessionRecord["category"];
  practiceKey: string;
  title: string;
  durationMinutes: number;
  completedAt: Date;
}): PracticeSessionRecord {
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    category: doc.category,
    practiceKey: doc.practiceKey,
    title: doc.title,
    durationMinutes: doc.durationMinutes,
    completedAt: new Date(doc.completedAt).toISOString(),
  };
}

export async function GET(request: Request) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const limitParam = Number(searchParams.get("limit") || "50");
    const limit = Number.isFinite(limitParam)
      ? Math.min(100, Math.max(1, Math.floor(limitParam)))
      : 50;

    const filter: Record<string, unknown> = {
      userId: new mongoose.Types.ObjectId(authResult.userId),
    };
    if (
      category &&
      ["yoga", "meditation", "acupressure", "breathing", "grounding"].includes(
        category
      )
    ) {
      filter.category = category;
    }

    const docs = await MentalWellbeingPractice.find(filter)
      .sort({ completedAt: -1 })
      .limit(limit)
      .lean();

    const sessions = docs.map((doc) => serializePractice(doc));
    const totalMinutes = sessions.reduce(
      (sum, item) => sum + item.durationMinutes,
      0
    );

    return jsonSuccess(
      {
        sessions,
        totalSessions: sessions.length,
        totalMinutes,
      },
      "Practice sessions loaded"
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/practices] GET failed: ${name}`);
    return jsonError("Unable to load practice history.", 500);
  }
}

export async function POST(request: Request) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = practiceSessionSchema.safeParse(rawBody);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Invalid practice session data.";
      return jsonError(message, 400);
    }

    await connectToDatabase();

    const created = await MentalWellbeingPractice.create({
      userId: new mongoose.Types.ObjectId(authResult.userId),
      category: parsed.data.category,
      practiceKey: parsed.data.practiceKey,
      title: parsed.data.title,
      durationMinutes: parsed.data.durationMinutes,
      completedAt: new Date(),
    });

    return jsonSuccess(
      serializePractice(created),
      "Practice session recorded",
      201
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/practices] POST failed: ${name}`);
    return jsonError("Unable to record practice session.", 500);
  }
}
