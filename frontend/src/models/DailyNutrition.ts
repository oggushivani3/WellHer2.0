import mongoose, { Schema, type Model, type HydratedDocument } from "mongoose";
import type { MealType } from "@/types/nutrition";

export interface IDailyNutrition {
  userId: mongoose.Types.ObjectId;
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
  lastActivityAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type DailyNutritionDocument = HydratedDocument<IDailyNutrition>;

const dailyNutritionSchema = new Schema<IDailyNutrition>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    calories: { type: Number, default: 0, min: 0 },
    proteinG: { type: Number, default: 0, min: 0 },
    carbsG: { type: Number, default: 0, min: 0 },
    fatG: { type: Number, default: 0, min: 0 },
    fiberG: { type: Number, default: 0, min: 0 },
    sugarG: { type: Number, default: 0, min: 0 },
    sodiumMg: { type: Number, default: 0, min: 0 },
    ironMg: { type: Number, default: 0, min: 0 },
    calciumMg: { type: Number, default: 0, min: 0 },
    waterMl: { type: Number, default: 0, min: 0, max: 10000 },
    entryCount: { type: Number, default: 0, min: 0 },
    mealsLogged: {
      type: [String],
      enum: ["breakfast", "lunch", "dinner", "snack"],
      default: [],
    },
    lastActivityAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "daily_nutrition",
  }
);

dailyNutritionSchema.index({ userId: 1, date: 1 }, { unique: true });

const DailyNutrition: Model<IDailyNutrition> =
  (mongoose.models.DailyNutrition as Model<IDailyNutrition> | undefined) ??
  mongoose.model<IDailyNutrition>("DailyNutrition", dailyNutritionSchema);

export default DailyNutrition;
