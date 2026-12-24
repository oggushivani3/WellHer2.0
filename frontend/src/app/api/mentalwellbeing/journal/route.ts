import mongoose from "mongoose";
import { requireAuthSession } from "@/lib/auth-session";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import {
  connectToDatabase,
  DatabaseConfigurationError,
} from "@/lib/mongodb";
import { serializeJournalEntry } from "@/lib/mentalwellbeing/analytics";
import { journalSchema } from "@/lib/validations/mentalWellbeing";
import MentalWellbeingJournal from "@/models/mentalWellbeingJournal";

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: Request) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const pageParam = Number(searchParams.get("page") || "1");
    const limitParam = Number(searchParams.get("limit") || "10");
    const q = searchParams.get("q")?.trim() || "";
    const tag = searchParams.get("tag")?.trim() || "";

    const page = Number.isFinite(pageParam) ? Math.max(1, Math.floor(pageParam)) : 1;
    const limit = Number.isFinite(limitParam)
      ? Math.min(50, Math.max(1, Math.floor(limitParam)))
      : 10;

    const userObjectId = new mongoose.Types.ObjectId(authResult.userId);
    const filter: Record<string, unknown> = { userId: userObjectId };

    if (tag) {
      filter.tags = tag;
    }

    if (q) {
      const pattern = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ title: pattern }, { content: pattern }, { tags: pattern }];
    }

    const [docs, total, availableTags] = await Promise.all([
      MentalWellbeingJournal.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      MentalWellbeingJournal.countDocuments(filter),
      MentalWellbeingJournal.distinct("tags", { userId: userObjectId }),
    ]);

    return jsonSuccess(
      {
        entries: docs.map((doc) => serializeJournalEntry(doc)),
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        availableTags: availableTags.filter(Boolean).sort(),
      },
      "Journal entries loaded"
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/journal] GET failed: ${name}`);
    return jsonError("Unable to load journal entries.", 500);
  }
}

export async function POST(request: Request) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = journalSchema.safeParse(rawBody);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Invalid journal entry.";
      return jsonError(message, 400);
    }

    await connectToDatabase();

    const uniqueTags = Array.from(
      new Set(parsed.data.tags.map((t) => t.trim()).filter(Boolean))
    );

    const created = await MentalWellbeingJournal.create({
      userId: new mongoose.Types.ObjectId(authResult.userId),
      title: parsed.data.title,
      content: parsed.data.content,
      tags: uniqueTags,
      promptUsed: parsed.data.promptUsed,
    });

    return jsonSuccess(
      serializeJournalEntry(created),
      "Journal entry saved",
      201
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/journal] POST failed: ${name}`);
    return jsonError("Unable to save journal entry.", 500);
  }
}
