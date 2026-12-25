import mongoose from "mongoose";
import {
  buildDateRangeKeys,
  buildInsightsPayload,
  getDateKey,
  serializeCheckIn,
  serializePracticeSession,
  serializeSleepRecord,
  serializeStressRecord,
} from "@/lib/mentalwellbeing/analytics";
import MentalWellbeingCheckIn from "@/models/mentalWellbeingCheckIn";
import MentalWellbeingPractice from "@/models/mentalWellbeingPractice";
import MentalWellbeingSleep from "@/models/mentalWellbeingSleep";
import MentalWellbeingStress from "@/models/mentalWellbeingStress";
import User from "@/models/User";
import type { MentalWellbeingInsightsData } from "@/types/mentalWellbeing";

export async function queryUserInsights(params: {
  userId: string;
  range: "7d" | "30d" | "custom";
  fromDateKey?: string;
  toDateKey?: string;
}): Promise<MentalWellbeingInsightsData> {
  const user = await User.findById(params.userId).select("timezone").lean();
  const timezone = user?.timezone || "UTC";
  const todayKey = getDateKey(new Date(), timezone);

  let fromDateKey: string;
  let toDateKey: string;

  if (params.range === "custom" && params.fromDateKey && params.toDateKey) {
    fromDateKey = params.fromDateKey;
    toDateKey = params.toDateKey;
  } else {
    const days = params.range === "30d" ? 30 : 7;
    const keys = buildDateRangeKeys(todayKey, days);
    fromDateKey = keys[0] ?? todayKey;
    toDateKey = todayKey;
  }

  const userObjectId = new mongoose.Types.ObjectId(params.userId);
  const dateFilter = { $gte: fromDateKey, $lte: toDateKey };

  const [y, m, d] = fromDateKey.split("-").map(Number);
  const [ty, tm, td] = toDateKey.split("-").map(Number);
  const fromUtc = new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
  const toUtc = new Date(Date.UTC(ty, tm - 1, td, 23, 59, 59, 999));

  const [
    allDateKeyDocs,
    checkInDocs,
    sleepDocs,
    stressDocs,
    practiceDocs,
  ] = await Promise.all([
    MentalWellbeingCheckIn.find({ userId: userObjectId })
      .select("dateKey")
      .sort({ dateKey: -1 })
      .limit(365)
      .lean(),
    MentalWellbeingCheckIn.find({ userId: userObjectId, dateKey: dateFilter })
      .sort({ dateKey: 1 })
      .lean(),
    MentalWellbeingSleep.find({ userId: userObjectId, dateKey: dateFilter })
      .sort({ dateKey: 1 })
      .lean(),
    MentalWellbeingStress.find({ userId: userObjectId, dateKey: dateFilter })
      .sort({ dateKey: 1 })
      .lean(),
    MentalWellbeingPractice.find({
      userId: userObjectId,
      completedAt: { $gte: fromUtc, $lte: toUtc },
    })
      .sort({ completedAt: -1 })
      .limit(100)
      .lean(),
  ]);

  return buildInsightsPayload({
    range: params.range,
    fromDateKey,
    toDateKey,
    todayKey,
    allCheckInDateKeys: allDateKeyDocs.map((doc) => doc.dateKey),
    checkIns: checkInDocs.map((doc) => serializeCheckIn(doc)),
    sleepRecords: sleepDocs.map((doc) => serializeSleepRecord(doc)),
    stressRecords: stressDocs.map((doc) => serializeStressRecord(doc)),
    practices: practiceDocs.map((doc) => serializePracticeSession(doc)),
  });
}
