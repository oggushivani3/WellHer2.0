import mongoose from "mongoose";
import { requireAuthSession } from "@/lib/auth-session";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import {
  connectToDatabase,
  DatabaseConfigurationError,
} from "@/lib/mongodb";
import { serializeCheckIn } from "@/lib/mentalwellbeing/analytics";
import { checkInSchema } from "@/lib/validations/mentalWellbeing";
import MentalWellbeingCheckIn from "@/models/mentalWellbeingCheckIn";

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
    return jsonError("Invalid check-in identifier.", 400);
  }

  try {
    await connectToDatabase();
    const doc = await MentalWellbeingCheckIn.findOne({
      _id: id,
      userId: authResult.userId,
    }).lean();

    if (!doc) {
      return jsonError("Mood check-in not found.", 404);
    }

    return jsonSuccess(serializeCheckIn(doc), "Mood check-in loaded");
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/check-ins/:id] GET failed: ${name}`);
    return jsonError("Unable to load mood check-in.", 500);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid check-in identifier.", 400);
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = checkInSchema.partial().safeParse(rawBody);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Invalid update data.";
      return jsonError(message, 400);
    }

    await connectToDatabase();

    const updateFields: Record<string, unknown> = {};
    if (parsed.data.mood !== undefined) updateFields.mood = parsed.data.mood;
    if (parsed.data.stressLevel !== undefined) {
      updateFields.stressLevel = parsed.data.stressLevel;
    }
    if (parsed.data.energyLevel !== undefined) {
      updateFields.energyLevel = parsed.data.energyLevel;
    }
    if (parsed.data.mentalDemand !== undefined) {
      updateFields.mentalDemand = parsed.data.mentalDemand;
    }
    if (parsed.data.energyLabel !== undefined) {
      updateFields.energyLabel = parsed.data.energyLabel;
    }
    if (parsed.data.sleepQualityLabel !== undefined) {
      updateFields.sleepQualityLabel = parsed.data.sleepQualityLabel;
    }
    if (parsed.data.selectedActivities !== undefined) {
      updateFields.selectedActivities = Array.from(
        new Set(
          parsed.data.selectedActivities.map((act) => act.trim()).filter(Boolean)
        )
      );
    }
    if (parsed.data.notes !== undefined) updateFields.notes = parsed.data.notes;
    if (parsed.data.tags !== undefined) {
      updateFields.tags = Array.from(
        new Set(parsed.data.tags.map((tag) => tag.trim()).filter(Boolean))
      );
    }

    const updated = await MentalWellbeingCheckIn.findOneAndUpdate(
      { _id: id, userId: authResult.userId },
      { $set: updateFields },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return jsonError("Mood check-in not found.", 404);
    }

    return jsonSuccess(serializeCheckIn(updated), "Mood check-in updated");
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/check-ins/:id] PATCH failed: ${name}`);
    return jsonError("Unable to update mood check-in.", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid check-in identifier.", 400);
  }

  try {
    await connectToDatabase();

    const deleted = await MentalWellbeingCheckIn.findOneAndDelete({
      _id: id,
      userId: authResult.userId,
    }).lean();

    if (!deleted) {
      return jsonError("Mood check-in not found.", 404);
    }

    return jsonSuccess({ id }, "Mood check-in deleted");
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/check-ins/:id] DELETE failed: ${name}`);
    return jsonError("Unable to delete mood check-in.", 500);
  }
}
