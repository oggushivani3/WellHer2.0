import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { isValidDateKey } from "@/lib/nutritech/dates";
import { getDailyTrackerBundle } from "@/lib/nutritech/summary";
import { detectNutrientGaps } from "@/lib/nutriher/nutrient-gap-detective";

export async function GET(request: Request) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const requestedDate = searchParams.get("date")?.trim();
    if (requestedDate && !isValidDateKey(requestedDate)) {
      return jsonError("Date must use YYYY-MM-DD format.", 400);
    }

    const bundle = await getDailyTrackerBundle(
      authCheck.userId,
      requestedDate || undefined
    );
    const gaps = detectNutrientGaps(bundle.summary, bundle.targets);

    return jsonSuccess(
      { date: bundle.date, gaps, summary: bundle.summary, targets: bundle.targets },
      "Nutrient gap check complete"
    );
  } catch (error) {
    console.error("GET /api/nutriher/gap-detective error:", error);
    return jsonError("Unable to analyze nutrient patterns right now.", 500);
  }
}
