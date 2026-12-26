export type LifeStage =
  | "Childhood"
  | "Adolescence"
  | "Adulthood"
  | "Pregnancy"
  | "Breastfeeding"
  | "Older adulthood";

export type PregnancyTrimester = "first" | "second" | "third" | null;

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export type CuisineTag = "Indian" | "International" | "Both";

export type FoodCategory =
  | "Grain & Cereal"
  | "Dal & Legume"
  | "Vegetable"
  | "Fruit"
  | "Dairy & Alternative"
  | "Protein & Egg"
  | "Nut & Seed"
  | "Beverage"
  | "Prepared Meal"
  | "Snack";

export interface NutrientSnapshot {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sugarG: number;
  sodiumMg: number;
  ironMg: number;
  calciumMg: number;
}

export interface NutritionTargets {
  dailyCalorieTarget: number;
  dailyProteinTargetG: number;
  dailyCarbsTargetG: number;
  dailyFatTargetG: number;
  dailyFiberTargetG: number;
  dailyWaterTargetMl: number;
}

export interface NutritionProfileDTO extends NutritionTargets {
  id: string;
  lifeStage: LifeStage;
  lifeStageConfirmed: boolean;
  trimester: PregnancyTrimester;
  dietaryPreferences: string[];
  allergies: string[];
  dislikes: string[];
  goals: string[];
  cuisinePreference: CuisineTag;
  parentGuardianNote: string;
  updatedAt: string;
}

export interface FoodItemDTO extends NutrientSnapshot {
  id: string;
  name: string;
  category: FoodCategory;
  cuisineTag: CuisineTag;
  servingLabel: string;
  servingGrams: number;
  source: string;
  isVerified: boolean;
  isCustom: boolean;
}

export interface FoodLogDTO {
  id: string;
  date: string;
  mealType: MealType;
  foodItemId: string | null;
  foodName: string;
  quantity: number;
  servingLabel: string;
  servingGrams: number;
  nutrientSnapshot: NutrientSnapshot;
  notes: string;
  loggedAt: string;
}

export interface DailyNutritionDTO extends NutrientSnapshot {
  date: string;
  waterMl: number;
  entryCount: number;
  mealsLogged: MealType[];
  updatedAt: string | null;
}

export interface NutritionStreakDTO {
  currentStreak: number;
  longestStreak: number;
  lastLoggedDate: string | null;
  completedDates: string[];
}

export interface DailyTrackerBundle {
  date: string;
  todayDate: string;
  timezone: string;
  summary: DailyNutritionDTO;
  targets: NutritionTargets;
  logs: FoodLogDTO[];
  streak: NutritionStreakDTO;
  recentDays: DailyNutritionDTO[];
}

export const DEFAULT_NUTRITION_TARGETS: NutritionTargets = {
  dailyCalorieTarget: 1800,
  dailyProteinTargetG: 65,
  dailyCarbsTargetG: 225,
  dailyFatTargetG: 60,
  dailyFiberTargetG: 25,
  dailyWaterTargetMl: 2000,
};

export const MEAL_TYPES: { key: MealType; label: string; hint: string }[] = [
  { key: "breakfast", label: "Breakfast", hint: "Morning nourishment" },
  { key: "lunch", label: "Lunch", hint: "Midday meal" },
  { key: "dinner", label: "Dinner", hint: "Evening meal" },
  { key: "snack", label: "Snacks", hint: "Light bites & drinks" },
];
