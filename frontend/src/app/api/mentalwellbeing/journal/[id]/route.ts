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

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid journal entry identifier.", 400);
  }

  try {
    await connectToDatabase();
    const doc = await MentalWellbeingJournal.findOne({
      _id: id,
      userId: authResult.userId,
    }).lean();

    if (!doc) {
      return jsonError("Journal entry not found.", 404);
    }

    return jsonSuccess(serializeJournalEntry(doc), "Journal entry loaded");
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/journal/:id] GET failed: ${name}`);
    return jsonError("Unable to load journal entry.", 500);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid journal entry identifier.", 400);
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = journalSchema.partial().safeParse(rawBody);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Invalid journal update.";
      return jsonError(message, 400);
    }

    await connectToDatabase();

    const updateFields: Record<string, unknown> = {};
    if (parsed.data.title !== undefined) updateFields.title = parsed.data.title;
    if (parsed.data.content !== undefined) updateFields.content = parsed.data.content;
    if (parsed.data.promptUsed !== undefined) {
      updateFields.promptUsed = parsed.data.promptUsed;
    }
    if (parsed.data.tags !== undefined) {
      updateFields.tags = Array.from(
        new Set(parsed.data.tags.map((t) => t.trim()).filter(Boolean))
      );
    }

    const updated = await MentalWellbeingJournal.findOneAndUpdate(
      { _id: id, userId: authResult.userId },
      { $set: updateFields },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return jsonError("Journal entry not found.", 404);
    }

    return jsonSuccess(serializeJournalEntry(updated), "Journal entry updated");
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/journal/:id] PATCH failed: ${name}`);
    return jsonError("Unable to update journal entry.", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid journal entry identifier.", 400);
  }

  try {
    await connectToDatabase();

    const deleted = await MentalWellbeingJournal.findOneAndDelete({
      _id: id,
      userId: authResult.userId,
    }).lean();

    if (!deleted) {
      return jsonError("Journal entry not found.", 404);
    }

    return jsonSuccess({ id }, "Journal entry deleted");
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/journal/:id] DELETE failed: ${name}`);
    return jsonError("Unable to delete journal entry.", 500);
  }
}
