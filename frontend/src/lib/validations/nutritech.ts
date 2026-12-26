import { z } from "zod";

export const dateKeySchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format")
  .refine((value) => {
    const [y, m, d] = value.split("-").map(Number);
    const parsed = new Date(Date.UTC(y, m - 1, d));
    return (
      parsed.getUTCFullYear() === y &&
      parsed.getUTCMonth() === m - 1 &&
      parsed.getUTCDate() === d
    );
  }, "Please provide a valid calendar date");

export const mealTypeSchema = z.enum(["breakfast", "lunch", "dinner", "snack"]);

export const lifeStageSchema = z.enum([
  "Childhood",
  "Adolescence",
  "Adulthood",
  "Pregnancy",
  "Breastfeeding",
  "Older adulthood",
]);

export const foodCategorySchema = z.enum([
  "Grain & Cereal",
  "Dal & Legume",
  "Vegetable",
  "Fruit",
  "Dairy & Alternative",
  "Protein & Egg",
  "Nut & Seed",
  "Beverage",
  "Prepared Meal",
  "Snack",
]);

export const cuisineTagSchema = z.enum(["Indian", "International", "Both"]);

export const nutritionProfileUpdateSchema = z.object({
  dailyCalorieTarget: z.number().min(800).max(6000).optional(),
  dailyProteinTargetG: z.number().min(10).max(300).optional(),
  dailyCarbsTargetG: z.number().min(20).max(800).optional(),
  dailyFatTargetG: z.number().min(10).max(250).optional(),
  dailyFiberTargetG: z.number().min(5).max(120).optional(),
  dailyWaterTargetMl: z.number().min(500).max(6000).optional(),
  lifeStage: lifeStageSchema.optional(),
  lifeStageConfirmed: z.boolean().optional(),
  trimester: z.enum(["first", "second", "third"]).nullable().optional(),
  dietaryPreferences: z.array(z.string().trim().min(1).max(40)).max(15).optional(),
  allergies: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  dislikes: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  goals: z.array(z.string().trim().min(1).max(60)).max(10).optional(),
  cuisinePreference: cuisineTagSchema.optional(),
  parentGuardianNote: z.string().trim().max(300).optional(),
});

export const createFoodItemSchema = z.object({
  name: z.string().trim().min(2, "Food name is required").max(100),
  category: foodCategorySchema.default("Prepared Meal"),
  cuisineTag: cuisineTagSchema.default("Both"),
  servingLabel: z.string().trim().min(1, "Serving label is required").max(60),
  servingGrams: z.number().min(1).max(2000),
  calories: z.number().min(0).max(5000),
  proteinG: z.number().min(0).max(300),
  carbsG: z.number().min(0).max(600),
  fatG: z.number().min(0).max(300),
  fiberG: z.number().min(0).max(150).optional().default(0),
  sugarG: z.number().min(0).max(300).optional().default(0),
  sodiumMg: z.number().min(0).max(10000).optional().default(0),
  ironMg: z.number().min(0).max(100).optional().default(0),
  calciumMg: z.number().min(0).max(5000).optional().default(0),
});

export const createFoodLogSchema = z.object({
  date: dateKeySchema,
  mealType: mealTypeSchema,
  foodItemId: z.string().trim().min(1, "Please choose a food item"),
  quantity: z.number().min(0.1, "Quantity must be at least 0.1").max(30),
  notes: z.string().trim().max(240).optional().default(""),
});

export const updateFoodLogSchema = z.object({
  mealType: mealTypeSchema.optional(),
  quantity: z.number().min(0.1).max(30).optional(),
  notes: z.string().trim().max(240).optional(),
});

export const waterUpdateSchema = z
  .object({
    date: dateKeySchema,
    waterMl: z.number().min(0).max(8000).optional(),
    deltaMl: z.number().min(-2000).max(2000).optional(),
  })
  .refine(
    (data) => typeof data.waterMl === "number" || typeof data.deltaMl === "number",
    { message: "Provide either waterMl or deltaMl" }
  );

export const mealPlanItemSchema = z.object({
  mealType: mealTypeSchema,
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(400).optional().default(""),
  estimatedCalories: z.number().min(0).max(5000).nullable().optional().default(null),
  tags: z.array(z.string().trim().max(40)).max(8).optional().default([]),
});

export const createMealPlanSchema = z.object({
  title: z.string().trim().min(2, "Plan title is required").max(120),
  planType: z.enum(["daily", "weekly"]).default("daily"),
  lifeStage: lifeStageSchema.default("Adulthood"),
  budgetTier: z.enum(["low", "moderate", "flexible"]).default("moderate"),
  dietaryTags: z.array(z.string().trim().max(40)).max(15).optional().default([]),
  notes: z.string().trim().max(500).optional().default(""),
  days: z
    .array(
      z.object({
        dayLabel: z.string().trim().min(1).max(40),
        meals: z.array(mealPlanItemSchema).min(1).max(8),
      })
    )
    .min(1)
    .max(7),
  source: z.enum(["manual", "template", "ai"]).optional().default("template"),
});

export const updateMealPlanSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  notes: z.string().trim().max(500).optional(),
  budgetTier: z.enum(["low", "moderate", "flexible"]).optional(),
});
