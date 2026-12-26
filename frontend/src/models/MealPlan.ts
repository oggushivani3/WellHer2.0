import mongoose, { Schema, type Model, type HydratedDocument } from "mongoose";
import type { LifeStage, MealType } from "@/types/nutrition";

export interface IMealPlanItem {
  mealType: MealType;
  title: string;
  description: string;
  estimatedCalories: number | null;
  tags: string[];
}

export interface IMealPlanDay {
  dayLabel: string;
  meals: IMealPlanItem[];
}

export interface IMealPlan {
  userId: mongoose.Types.ObjectId;
  title: string;
  planType: "daily" | "weekly";
  lifeStage: LifeStage;
  budgetTier: "low" | "moderate" | "flexible";
  dietaryTags: string[];
  notes: string;
  days: IMealPlanDay[];
  source: "manual" | "template" | "ai";
  createdAt: Date;
  updatedAt: Date;
}

export type MealPlanDocument = HydratedDocument<IMealPlan>;

const mealPlanItemSchema = new Schema<IMealPlanItem>(
  {
    mealType: {
      type: String,
      enum: ["breakfast", "lunch", "dinner", "snack"],
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 400, default: "" },
    estimatedCalories: { type: Number, default: null },
    tags: { type: [String], default: [] },
  },
  { _id: false }
);

const mealPlanDaySchema = new Schema<IMealPlanDay>(
  {
    dayLabel: { type: String, required: true, trim: true, maxlength: 40 },
    meals: { type: [mealPlanItemSchema], default: [] },
  },
  { _id: false }
);

const mealPlanSchema = new Schema<IMealPlan>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    planType: {
      type: String,
      enum: ["daily", "weekly"],
      default: "daily",
    },
    lifeStage: {
      type: String,
      enum: [
        "Childhood",
        "Adolescence",
        "Adulthood",
        "Pregnancy",
        "Breastfeeding",
        "Older adulthood",
      ],
      default: "Adulthood",
    },
    budgetTier: {
      type: String,
      enum: ["low", "moderate", "flexible"],
      default: "moderate",
    },
    dietaryTags: { type: [String], default: [] },
    notes: { type: String, trim: true, maxlength: 500, default: "" },
    days: { type: [mealPlanDaySchema], default: [] },
    source: {
      type: String,
      enum: ["manual", "template", "ai"],
      default: "manual",
    },
  },
  {
    timestamps: true,
    collection: "meal_plans",
  }
);

const MealPlan: Model<IMealPlan> =
  (mongoose.models.MealPlan as Model<IMealPlan> | undefined) ??
  mongoose.model<IMealPlan>("MealPlan", mealPlanSchema);

export default MealPlan;
