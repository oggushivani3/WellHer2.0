import mongoose, { Schema, type HydratedDocument, type Model } from "mongoose";
import type { StressLevel } from "@/types/mentalWellbeing";

export interface IMentalWellbeingStress {
  userId: mongoose.Types.ObjectId;
  dateKey: string; // YYYY-MM-DD
  level: StressLevel;
  score: number; // 1 (low) | 2 (moderate) | 3 (high)
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export type MentalWellbeingStressDocument =
  HydratedDocument<IMentalWellbeingStress>;

const mentalWellbeingStressSchema = new Schema<IMentalWellbeingStress>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
      index: true,
    },
    dateKey: {
      type: String,
      required: [true, "Date key is required"],
      match: [/^\d{4}-\d{2}-\d{2}$/, "dateKey must be YYYY-MM-DD"],
      trim: true,
    },
    level: {
      type: String,
      required: [true, "Stress level is required"],
      enum: ["low", "moderate", "high"],
    },
    score: {
      type: Number,
      required: [true, "Stress score is required"],
      min: 1,
      max: 3,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    timestamps: true,
    collection: "mw_stress_records",
  }
);

mentalWellbeingStressSchema.index({ userId: 1, dateKey: 1 }, { unique: true });
mentalWellbeingStressSchema.index({ userId: 1, dateKey: -1 });

const MentalWellbeingStress: Model<IMentalWellbeingStress> =
  (mongoose.models.MentalWellbeingStress as
    | Model<IMentalWellbeingStress>
    | undefined) ??
  mongoose.model<IMentalWellbeingStress>(
    "MentalWellbeingStress",
    mentalWellbeingStressSchema
  );

export default MentalWellbeingStress;
