import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import MentalWellbeingCheckIn from "@/models/mentalWellbeingCheckIn";
import MentalWellbeingSleep from "@/models/mentalWellbeingSleep";
import { getDailyTrackerBundle, toObjectId } from "@/lib/nutritech/summary";
import {
  MOOD_FOOD_SUGGESTIONS,
  buildMoodNutritionInsights,
  mergeConnectedWellbeingAndNutrition,
} from "@/lib/nutriher/nutrition-mood-connection";

/**
 * Connects READ-ONLY to Mental Wellbeing (`mw_check_ins` & `mw_sleep_records`)
 * alongside NutriTech daily nutrition and returns mood-based food suggestions.
 */
export async function GET() {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    await connectToDatabase();
    const bundle = await getDailyTrackerBundle(authCheck.userId);
    const uid = toObjectId(authCheck.userId);
    const startDate = bundle.recentDays[0]?.date ?? bundle.date;

    const [mwCheckIns, mwSleeps] = await Promise.all([
      MentalWellbeingCheckIn.find({
        userId: uid,
        dateKey: { $gte: startDate, $lte: bundle.date },
      })
        .sort({ dateKey: -1 })
        .lean(),
      MentalWellbeingSleep.find({
        userId: uid,
        dateKey: { $gte: startDate, $lte: bundle.date },
      })
        .sort({ dateKey: -1 })
        .lean(),
    ]);

    const moodLogs = mwCheckIns.map((c) => ({
      date: c.dateKey,
      mood: c.mood,
      energyLevel: c.energyLevel,
      stressLevel: c.stressLevel,
    }));
    const sleepLogs = mwSleeps.map((s) => ({
      date: s.dateKey,
      sleepHours: s.durationMinutes / 60,
      qualityScore: s.qualityScore,
    }));

    const rows = mergeConnectedWellbeingAndNutrition(
      bundle.recentDays,
      moodLogs,
      sleepLogs
    );
    const latestMood = moodLogs[0]?.mood ?? "calm";

    return jsonSuccess(
      {
        latestMood: moodLogs[0] ?? null,
        suggestions: MOOD_FOOD_SUGGESTIONS[latestMood],
        rows,
        insights: buildMoodNutritionInsights(rows),
      },
      "Connected Mental Wellbeing mood & food suggestions loaded"
    );
  } catch (error) {
    console.error("GET /api/nutriher/mood-connection error:", error);
    return jsonError("Unable to load connected mood insights right now.", 500);
  }
}
