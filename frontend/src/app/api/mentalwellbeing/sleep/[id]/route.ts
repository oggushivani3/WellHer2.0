import mongoose from "mongoose";
import { requireAuthSession } from "@/lib/auth-session";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import {
  connectToDatabase,
  DatabaseConfigurationError,
} from "@/lib/mongodb";
import { serializeSleepRecord } from "@/lib/mentalwellbeing/analytics";
import { sleepSchema } from "@/lib/validations/mentalWellbeing";
import MentalWellbeingSleep from "@/models/mentalWellbeingSleep";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid sleep record identifier.", 400);
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = sleepSchema.partial().safeParse(rawBody);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Invalid sleep update data.";
      return jsonError(message, 400);
    }

    await connectToDatabase();

    const updateFields: Record<string, unknown> = {};
    if (parsed.data.bedtime !== undefined) updateFields.bedtime = parsed.data.bedtime;
    if (parsed.data.wakeTime !== undefined) updateFields.wakeTime = parsed.data.wakeTime;
    if (parsed.data.durationMinutes !== undefined) {
      updateFields.durationMinutes = parsed.data.durationMinutes;
    }
    if (parsed.data.qualityScore !== undefined) {
      updateFields.qualityScore = parsed.data.qualityScore;
    }
    if (parsed.data.notes !== undefined) updateFields.notes = parsed.data.notes;

    const updated = await MentalWellbeingSleep.findOneAndUpdate(
      { _id: id, userId: authResult.userId },
      { $set: updateFields },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return jsonError("Sleep record not found.", 404);
    }

    return jsonSuccess(serializeSleepRecord(updated), "Sleep record updated");
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/sleep/:id] PATCH failed: ${name}`);
    return jsonError("Unable to update sleep record.", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid sleep record identifier.", 400);
  }

  try {
    await connectToDatabase();

    const deleted = await MentalWellbeingSleep.findOneAndDelete({
      _id: id,
      userId: authResult.userId,
    }).lean();

    if (!deleted) {
      return jsonError("Sleep record not found.", 404);
    }

    return jsonSuccess({ id }, "Sleep record deleted");
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/sleep/:id] DELETE failed: ${name}`);
    return jsonError("Unable to delete sleep record.", 500);
  }
}
