import mongoose, { Schema, type Model, type HydratedDocument } from "mongoose";

export type MoodLabel = "calm" | "energized" | "tired" | "stressed" | "low" | "happy";

export interface IMoodNutritionLog {
  userId: mongoose.Types.ObjectId;
  date: string;
  mood: MoodLabel;
  energyLevel: number;
  sleepHours: number;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export type MoodNutritionLogDocument = HydratedDocument<IMoodNutritionLog>;

const moodNutritionLogSchema = new Schema<IMoodNutritionLog>(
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
    mood: {
      type: String,
      enum: ["calm", "energized", "tired", "stressed", "low", "happy"],
      required: true,
    },
    energyLevel: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    sleepHours: {
      type: Number,
      min: 0,
      max: 24,
      default: 7,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
  },
  {
    timestamps: true,
    collection: "mood_nutrition_logs",
  }
);

moodNutritionLogSchema.index({ userId: 1, date: 1 }, { unique: true });

const MoodNutritionLog: Model<IMoodNutritionLog> =
  (mongoose.models.MoodNutritionLog as Model<IMoodNutritionLog> | undefined) ??
  mongoose.model<IMoodNutritionLog>("MoodNutritionLog", moodNutritionLogSchema);

export default MoodNutritionLog;
