import mongoose from "mongoose";
import { requireAuthSession } from "@/lib/auth-session";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import {
  connectToDatabase,
  DatabaseConfigurationError,
  isMongoUriConfigured,
} from "@/lib/mongodb";
import {
  buildGentleSuggestion,
  buildOverviewTrend,
  calculateCheckInStreak,
  getDateKey,
  serializeCheckIn,
  serializeSleepRecord,
  serializeStressRecord,
} from "@/lib/mentalwellbeing/analytics";
import MentalWellbeingCheckIn from "@/models/mentalWellbeingCheckIn";
import MentalWellbeingJournal from "@/models/mentalWellbeingJournal";
import MentalWellbeingPractice from "@/models/mentalWellbeingPractice";
import MentalWellbeingSleep from "@/models/mentalWellbeingSleep";
import MentalWellbeingStress from "@/models/mentalWellbeingStress";
import User from "@/models/User";
import type { MentalWellbeingOverview } from "@/types/mentalWellbeing";

/**
 * GET /api/mentalwellbeing/overview
 * Returns the authenticated user's Mental Wellbeing dashboard snapshot.
 */
export async function GET() {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  const fallbackName = authResult.session.user?.name?.trim() || "there";

  if (!isMongoUriConfigured()) {
    const overview: MentalWellbeingOverview = {
      userName: fallbackName,
      hasData: false,
      dbConfigured: false,
      aiAssistantConsent: false,
      healthDataConsent: false,
      todayCheckIn: null,
      latestSleep: null,
      latestStress: null,
      recentPracticeCount: 0,
      journalCount: 0,
      checkInStreakDays: 0,
      moodTrend: [],
      gentleSuggestion: buildGentleSuggestion(null, null),
    };
    return jsonSuccess(
      overview,
      "Overview loaded (database not configured yet)"
    );
  }

  try {
    await connectToDatabase();

    const userObjectId = new mongoose.Types.ObjectId(authResult.userId);
    const [
      user,
      recentCheckInDocs,
      recentPracticeCount,
      journalCount,
      latestSleepDoc,
      latestStressDoc,
    ] = await Promise.all([
      User.findById(authResult.userId)
        .select("name preferredName timezone consent")
        .lean(),
      MentalWellbeingCheckIn.find({ userId: userObjectId })
        .sort({ dateKey: -1 })
        .limit(14)
        .lean(),
      MentalWellbeingPractice.countDocuments({ userId: userObjectId }),
      MentalWellbeingJournal.countDocuments({ userId: userObjectId }),
      MentalWellbeingSleep.findOne({ userId: userObjectId })
        .sort({ dateKey: -1 })
        .lean(),
      MentalWellbeingStress.findOne({ userId: userObjectId })
        .sort({ dateKey: -1 })
        .lean(),
    ]);

    const displayName =
      user?.preferredName?.trim() || user?.name?.trim() || fallbackName;
    const timezone = user?.timezone || "UTC";
    const todayKey = getDateKey(new Date(), timezone);

    const recentCheckIns = recentCheckInDocs.map((doc) => serializeCheckIn(doc));
    const latestSleep = latestSleepDoc
      ? serializeSleepRecord(latestSleepDoc)
      : null;
    const latestStress = latestStressDoc
      ? serializeStressRecord(latestStressDoc)
      : null;
    const todayCheckIn =
      recentCheckIns.find((entry) => entry.dateKey === todayKey) ?? null;
    const streakDays = calculateCheckInStreak(
      recentCheckIns.map((entry) => entry.dateKey),
      todayKey
    );
    const moodTrend = buildOverviewTrend(recentCheckIns.slice(0, 7));

    const overview: MentalWellbeingOverview = {
      userName: displayName,
      hasData:
        recentCheckIns.length > 0 ||
        recentPracticeCount > 0 ||
        journalCount > 0 ||
        latestSleep !== null ||
        latestStress !== null,
      dbConfigured: true,
      aiAssistantConsent: Boolean(user?.consent?.aiAssistantConsent),
      healthDataConsent: Boolean(user?.consent?.healthDataConsent),
      todayCheckIn,
      latestSleep,
      latestStress,
      recentPracticeCount,
      journalCount,
      checkInStreakDays: streakDays,
      moodTrend,
      gentleSuggestion: buildGentleSuggestion(todayCheckIn, latestStress),
    };

    return jsonSuccess(overview, "Mental Wellbeing overview loaded");
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/overview] GET failed: ${name}`);
    return jsonError("Unable to load Mental Wellbeing overview.", 500);
  }
}
