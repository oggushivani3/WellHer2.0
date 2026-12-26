import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { isValidDateKey } from "@/lib/nutritech/dates";
import { getDailyTrackerBundle } from "@/lib/nutritech/summary";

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
    return jsonSuccess(bundle, "Daily nutrition summary loaded");
  } catch (error) {
    console.error("GET /api/nutritech/daily error:", error);
    return jsonError("Unable to load your daily summary right now.", 500);
  }
}
