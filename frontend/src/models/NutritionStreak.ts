import mongoose, { Schema, type Model, type HydratedDocument } from "mongoose";

export interface INutritionStreak {
  userId: mongoose.Types.ObjectId;
  currentStreak: number;
  longestStreak: number;
  lastLoggedDate: string | null;
  completedDates: string[];
  createdAt: Date;
  updatedAt: Date;
}

export type NutritionStreakDocument = HydratedDocument<INutritionStreak>;

const nutritionStreakSchema = new Schema<INutritionStreak>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    currentStreak: { type: Number, default: 0, min: 0 },
    longestStreak: { type: Number, default: 0, min: 0 },
    lastLoggedDate: {
      type: String,
      match: /^\d{4}-\d{2}-\d{2}$/,
      default: null,
    },
    completedDates: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: "nutrition_streaks",
  }
);

const NutritionStreak: Model<INutritionStreak> =
  (mongoose.models.NutritionStreak as Model<INutritionStreak> | undefined) ??
  mongoose.model<INutritionStreak>("NutritionStreak", nutritionStreakSchema);

export default NutritionStreak;
