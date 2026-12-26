import mongoose from "mongoose";
import { requireAuthSession } from "@/lib/auth-session";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import {
  connectToDatabase,
  DatabaseConfigurationError,
} from "@/lib/mongodb";
import { serializeStressRecord } from "@/lib/mentalwellbeing/analytics";
import { STRESS_LEVEL_OPTIONS } from "@/lib/mentalwellbeing/constants";
import { stressSchema } from "@/lib/validations/mentalWellbeing";
import MentalWellbeingStress from "@/models/mentalWellbeingStress";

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
    return jsonError("Invalid stress record identifier.", 400);
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = stressSchema.partial().safeParse(rawBody);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Invalid stress update data.";
      return jsonError(message, 400);
    }

    await connectToDatabase();

    const updateFields: Record<string, unknown> = {};
    if (parsed.data.level !== undefined) {
      updateFields.level = parsed.data.level;
      updateFields.score =
        STRESS_LEVEL_OPTIONS.find((item) => item.value === parsed.data.level)
          ?.score ?? 2;
    }
    if (parsed.data.notes !== undefined) updateFields.notes = parsed.data.notes;

    const updated = await MentalWellbeingStress.findOneAndUpdate(
      { _id: id, userId: authResult.userId },
      { $set: updateFields },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return jsonError("Stress record not found.", 404);
    }

    return jsonSuccess(serializeStressRecord(updated), "Stress record updated");
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/stress/:id] PATCH failed: ${name}`);
    return jsonError("Unable to update stress record.", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid stress record identifier.", 400);
  }

  try {
    await connectToDatabase();

    const deleted = await MentalWellbeingStress.findOneAndDelete({
      _id: id,
      userId: authResult.userId,
    }).lean();

    if (!deleted) {
      return jsonError("Stress record not found.", 404);
    }

    return jsonSuccess({ id }, "Stress record deleted");
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/stress/:id] DELETE failed: ${name}`);
    return jsonError("Unable to delete stress record.", 500);
  }
}
