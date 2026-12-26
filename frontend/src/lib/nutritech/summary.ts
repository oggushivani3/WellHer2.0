import mongoose from "mongoose";
import User from "@/models/User";
import NutritionProfile from "@/models/NutritionProfile";
import FoodLog from "@/models/FoodLog";
import DailyNutrition from "@/models/DailyNutrition";
import NutritionStreak from "@/models/NutritionStreak";
import type {
  DailyNutritionDTO,
  DailyTrackerBundle,
  FoodItemDTO,
  FoodLogDTO,
  MealType,
  NutritionProfileDTO,
  NutritionStreakDTO,
  NutritionTargets,
} from "@/types/nutrition";
import { DEFAULT_NUTRITION_TARGETS } from "@/types/nutrition";
import {
  aggregateNutrientSnapshots,
  computeStreakStats,
  emptyNutrientSnapshot,
} from "./calculations";
import { addDaysToDateKey, getDateKeyInTimezone } from "./dates";
import { resolveSafeTimezone } from "@/lib/date-utils";

export function toObjectId(userId: string): mongoose.Types.ObjectId {
  return new mongoose.Types.ObjectId(userId);
}

export function serializeFoodItem(doc: {
  _id: mongoose.Types.ObjectId;
  name: string;
  category: FoodItemDTO["category"];
  cuisineTag: FoodItemDTO["cuisineTag"];
  servingLabel: string;
  servingGrams: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sugarG: number;
  sodiumMg: number;
  ironMg: number;
  calciumMg: number;
  source: string;
  isVerified: boolean;
  createdByUserId?: mongoose.Types.ObjectId | null;
}): FoodItemDTO {
  return {
    id: doc._id.toString(),
    name: doc.name,
    category: doc.category,
    cuisineTag: doc.cuisineTag,
    servingLabel: doc.servingLabel,
    servingGrams: doc.servingGrams,
    calories: doc.calories,
    proteinG: doc.proteinG,
    carbsG: doc.carbsG,
    fatG: doc.fatG,
    fiberG: doc.fiberG ?? 0,
    sugarG: doc.sugarG ?? 0,
    sodiumMg: doc.sodiumMg ?? 0,
    ironMg: doc.ironMg ?? 0,
    calciumMg: doc.calciumMg ?? 0,
    source: doc.source,
    isVerified: Boolean(doc.isVerified),
    isCustom: Boolean(doc.createdByUserId),
  };
}

export function serializeFoodLog(doc: {
  _id: mongoose.Types.ObjectId;
  date: string;
  mealType: MealType;
  foodItemId?: mongoose.Types.ObjectId | null;
  foodName: string;
  quantity: number;
  servingLabel: string;
  servingGrams: number;
  nutrientSnapshot: FoodLogDTO["nutrientSnapshot"];
  notes?: string;
  loggedAt: Date;
}): FoodLogDTO {
  return {
    id: doc._id.toString(),
    date: doc.date,
    mealType: doc.mealType,
    foodItemId: doc.foodItemId ? doc.foodItemId.toString() : null,
    foodName: doc.foodName,
    quantity: doc.quantity,
    servingLabel: doc.servingLabel,
    servingGrams: doc.servingGrams,
    nutrientSnapshot: {
      calories: doc.nutrientSnapshot.calories ?? 0,
      proteinG: doc.nutrientSnapshot.proteinG ?? 0,
      carbsG: doc.nutrientSnapshot.carbsG ?? 0,
      fatG: doc.nutrientSnapshot.fatG ?? 0,
      fiberG: doc.nutrientSnapshot.fiberG ?? 0,
      sugarG: doc.nutrientSnapshot.sugarG ?? 0,
      sodiumMg: doc.nutrientSnapshot.sodiumMg ?? 0,
      ironMg: doc.nutrientSnapshot.ironMg ?? 0,
      calciumMg: doc.nutrientSnapshot.calciumMg ?? 0,
    },
    notes: doc.notes ?? "",
    loggedAt: new Date(doc.loggedAt).toISOString(),
  };
}

export function emptyDailyNutrition(date: string): DailyNutritionDTO {
  return {
    date,
    ...emptyNutrientSnapshot(),
    waterMl: 0,
    entryCount: 0,
    mealsLogged: [],
    updatedAt: null,
  };
}

export function serializeDailyNutrition(doc: {
  date: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sugarG: number;
  sodiumMg: number;
  ironMg: number;
  calciumMg: number;
  waterMl: number;
  entryCount: number;
  mealsLogged: MealType[];
  updatedAt?: Date | null;
}): DailyNutritionDTO {
  return {
    date: doc.date,
    calories: doc.calories ?? 0,
    proteinG: doc.proteinG ?? 0,
    carbsG: doc.carbsG ?? 0,
    fatG: doc.fatG ?? 0,
    fiberG: doc.fiberG ?? 0,
    sugarG: doc.sugarG ?? 0,
    sodiumMg: doc.sodiumMg ?? 0,
    ironMg: doc.ironMg ?? 0,
    calciumMg: doc.calciumMg ?? 0,
    waterMl: doc.waterMl ?? 0,
    entryCount: doc.entryCount ?? 0,
    mealsLogged: Array.isArray(doc.mealsLogged) ? doc.mealsLogged : [],
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
  };
}

export async function getUserTimezone(userId: string): Promise<string> {
  const user = await User.findById(userId).select("timezone").lean();
  return resolveSafeTimezone(user?.timezone);
}

export async function getOrCreateNutritionProfile(
  userId: string
): Promise<NutritionProfileDTO> {
  const uid = toObjectId(userId);
  const doc = await NutritionProfile.findOneAndUpdate(
    { userId: uid },
    { $setOnInsert: { userId: uid } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  ).lean();

  return {
    id: doc._id.toString(),
    lifeStage: doc.lifeStage,
    lifeStageConfirmed: Boolean(doc.lifeStageConfirmed),
    trimester: doc.trimester ?? null,
    dietaryPreferences: doc.dietaryPreferences ?? [],
    allergies: doc.allergies ?? [],
    dislikes: doc.dislikes ?? [],
    goals: doc.goals ?? [],
    cuisinePreference: doc.cuisinePreference ?? "Both",
    parentGuardianNote: doc.parentGuardianNote ?? "",
    dailyCalorieTarget:
      doc.dailyCalorieTarget ?? DEFAULT_NUTRITION_TARGETS.dailyCalorieTarget,
    dailyProteinTargetG:
      doc.dailyProteinTargetG ?? DEFAULT_NUTRITION_TARGETS.dailyProteinTargetG,
    dailyCarbsTargetG:
      doc.dailyCarbsTargetG ?? DEFAULT_NUTRITION_TARGETS.dailyCarbsTargetG,
    dailyFatTargetG:
      doc.dailyFatTargetG ?? DEFAULT_NUTRITION_TARGETS.dailyFatTargetG,
    dailyFiberTargetG:
      doc.dailyFiberTargetG ?? DEFAULT_NUTRITION_TARGETS.dailyFiberTargetG,
    dailyWaterTargetMl:
      doc.dailyWaterTargetMl ?? DEFAULT_NUTRITION_TARGETS.dailyWaterTargetMl,
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

export function extractTargets(profile: NutritionProfileDTO): NutritionTargets {
  return {
    dailyCalorieTarget: profile.dailyCalorieTarget,
    dailyProteinTargetG: profile.dailyProteinTargetG,
    dailyCarbsTargetG: profile.dailyCarbsTargetG,
    dailyFatTargetG: profile.dailyFatTargetG,
    dailyFiberTargetG: profile.dailyFiberTargetG,
    dailyWaterTargetMl: profile.dailyWaterTargetMl,
  };
}

export async function recalculateUserStreak(
  userId: string,
  timezone?: string
): Promise<NutritionStreakDTO> {
  const uid = toObjectId(userId);
  const tz = timezone ?? (await getUserTimezone(userId));
  const todayKey = getDateKeyInTimezone(tz);

  const activeDays = await DailyNutrition.find({
    userId: uid,
    $or: [{ entryCount: { $gt: 0 } }, { waterMl: { $gt: 0 } }],
  })
    .select("date")
    .lean();

  const stats = computeStreakStats(
    activeDays.map((d) => d.date),
    todayKey
  );

  await NutritionStreak.findOneAndUpdate(
    { userId: uid },
    {
      $set: {
        currentStreak: stats.currentStreak,
        longestStreak: stats.longestStreak,
        lastLoggedDate: stats.lastLoggedDate,
        completedDates: stats.completedDates,
      },
    },
    { upsert: true, new: true }
  );

  return stats;
}

/** Recomputes DailyNutrition from FoodLog docs while preserving existing waterMl. */
export async function recalculateDailyNutrition(
  userId: string,
  date: string
): Promise<DailyNutritionDTO> {
  const uid = toObjectId(userId);
  const logs = await FoodLog.find({ userId: uid, date })
    .select("mealType nutrientSnapshot")
    .lean();

  const totals = aggregateNutrientSnapshots(logs.map((l) => l.nutrientSnapshot));
  const mealsSet = new Set<MealType>();
  for (const log of logs) {
    mealsSet.add(log.mealType);
  }
  const mealsLogged = Array.from(mealsSet);

  const updated = await DailyNutrition.findOneAndUpdate(
    { userId: uid, date },
    {
      $set: {
        ...totals,
        entryCount: logs.length,
        mealsLogged,
        lastActivityAt: logs.length > 0 ? new Date() : null,
      },
      $setOnInsert: {
        waterMl: 0,
      },
    },
    { new: true, upsert: true }
  ).lean();

  return serializeDailyNutrition(updated);
}

export async function getDailyTrackerBundle(
  userId: string,
  requestedDate?: string
): Promise<DailyTrackerBundle> {
  const timezone = await getUserTimezone(userId);
  const todayDate = getDateKeyInTimezone(timezone);
  const date = requestedDate ?? todayDate;
  const uid = toObjectId(userId);

  const startDate = addDaysToDateKey(date, -6);

  const [profile, logDocs, summaryDoc, recentDocs, streak] = await Promise.all([
    getOrCreateNutritionProfile(userId),
    FoodLog.find({ userId: uid, date }).sort({ loggedAt: 1 }).lean(),
    DailyNutrition.findOne({ userId: uid, date }).lean(),
    DailyNutrition.find({
      userId: uid,
      date: { $gte: startDate, $lte: date },
    })
      .sort({ date: 1 })
      .lean(),
    recalculateUserStreak(userId, timezone),
  ]);

  const recentMap = new Map(recentDocs.map((d) => [d.date, serializeDailyNutrition(d)]));
  const recentDays: DailyNutritionDTO[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const key = addDaysToDateKey(date, offset);
    recentDays.push(recentMap.get(key) ?? emptyDailyNutrition(key));
  }

  return {
    date,
    todayDate,
    timezone,
    summary: summaryDoc ? serializeDailyNutrition(summaryDoc) : emptyDailyNutrition(date),
    targets: extractTargets(profile),
    logs: logDocs.map(serializeFoodLog),
    streak,
    recentDays,
  };
}

/**
 * Empty zero-data bundle used when viewing NutriTech UI in signed-out Preview Mode.
 * Contains no real user records and never bypasses API authentication.
 */
export function getPreviewTrackerBundle(requestedDate?: string): DailyTrackerBundle {
  const timezone = "UTC";
  const todayDate = getDateKeyInTimezone(timezone);
  const date = requestedDate ?? todayDate;
  const recentDays: DailyNutritionDTO[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    recentDays.push(emptyDailyNutrition(addDaysToDateKey(date, offset)));
  }

  return {
    date,
    todayDate,
    timezone,
    summary: emptyDailyNutrition(date),
    targets: { ...DEFAULT_NUTRITION_TARGETS },
    logs: [],
    streak: {
      currentStreak: 0,
      longestStreak: 0,
      lastLoggedDate: null,
      completedDates: [],
    },
    recentDays,
  };
}
