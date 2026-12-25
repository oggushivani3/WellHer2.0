import { requireAuthSession } from "@/lib/auth-session";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import {
  connectToDatabase,
  DatabaseConfigurationError,
} from "@/lib/mongodb";
import { dateKeySchema } from "@/lib/validations/mentalWellbeing";
import { queryUserInsights } from "@/lib/mentalwellbeing/insightsQuery";

export async function GET(request: Request) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  try {
    const { searchParams } = new URL(request.url);
    const rangeParam = searchParams.get("range") || "7d";
    const fromParam = searchParams.get("from");
    const toParam = searchParams.get("to");

    let range: "7d" | "30d" | "custom" = "7d";
    let fromDateKey: string | undefined;
    let toDateKey: string | undefined;

    if (rangeParam === "30d") {
      range = "30d";
    } else if (rangeParam === "custom" || (fromParam && toParam)) {
      const fromCheck = dateKeySchema.safeParse(fromParam);
      const toCheck = dateKeySchema.safeParse(toParam);
      if (!fromCheck.success || !toCheck.success) {
        return jsonError("Provide valid from and to dates (YYYY-MM-DD).", 400);
      }
      if (fromCheck.data > toCheck.data) {
        return jsonError("Start date cannot be after end date.", 400);
      }
      range = "custom";
      fromDateKey = fromCheck.data;
      toDateKey = toCheck.data;
    }

    await connectToDatabase();

    const insights = await queryUserInsights({
      userId: authResult.userId,
      range,
      fromDateKey,
      toDateKey,
    });

    return jsonSuccess(insights, "Wellness insights loaded");
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/insights] GET failed: ${name}`);
    return jsonError("Unable to load wellness insights.", 500);
  }
}
