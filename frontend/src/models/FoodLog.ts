import mongoose, { Schema, type Model, type HydratedDocument } from "mongoose";
import type { MealType, NutrientSnapshot } from "@/types/nutrition";

export interface IFoodLog {
  userId: mongoose.Types.ObjectId;
  date: string;
  mealType: MealType;
  foodItemId: mongoose.Types.ObjectId | null;
  foodName: string;
  quantity: number;
  servingLabel: string;
  servingGrams: number;
  /** Stored snapshot protects historical logs if catalog entries change later. */
  nutrientSnapshot: NutrientSnapshot;
  /** Base 1-serving nutrients kept so quantity edits stay exact. */
  perServingSnapshot: NutrientSnapshot;
  notes: string;
  loggedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type FoodLogDocument = HydratedDocument<IFoodLog>;

const nutrientSnapshotSchema = new Schema<NutrientSnapshot>(
  {
    calories: { type: Number, required: true, min: 0 },
    proteinG: { type: Number, required: true, min: 0 },
    carbsG: { type: Number, required: true, min: 0 },
    fatG: { type: Number, required: true, min: 0 },
    fiberG: { type: Number, default: 0, min: 0 },
    sugarG: { type: Number, default: 0, min: 0 },
    sodiumMg: { type: Number, default: 0, min: 0 },
    ironMg: { type: Number, default: 0, min: 0 },
    calciumMg: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const foodLogSchema = new Schema<IFoodLog>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    mealType: {
      type: String,
      enum: ["breakfast", "lunch", "dinner", "snack"],
      required: true,
    },
    foodItemId: {
      type: Schema.Types.ObjectId,
      ref: "FoodItem",
      default: null,
    },
    foodName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0.1,
      max: 30,
    },
    servingLabel: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    servingGrams: {
      type: Number,
      required: true,
      min: 1,
    },
    nutrientSnapshot: {
      type: nutrientSnapshotSchema,
      required: true,
    },
    perServingSnapshot: {
      type: nutrientSnapshotSchema,
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 240,
      default: "",
    },
    loggedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    collection: "food_logs",
  }
);

foodLogSchema.index({ userId: 1, date: 1, mealType: 1 });

const FoodLog: Model<IFoodLog> =
  (mongoose.models.FoodLog as Model<IFoodLog> | undefined) ??
  mongoose.model<IFoodLog>("FoodLog", foodLogSchema);

export default FoodLog;
