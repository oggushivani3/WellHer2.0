import mongoose, { Schema, type HydratedDocument, type Model } from "mongoose";
import type { PracticeCategory } from "@/types/mentalWellbeing";

export interface IMentalWellbeingPractice {
  userId: mongoose.Types.ObjectId;
  category: PracticeCategory;
  practiceKey: string;
  title: string;
  durationMinutes: number;
  completedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type MentalWellbeingPracticeDocument =
  HydratedDocument<IMentalWellbeingPractice>;

const mentalWellbeingPracticeSchema = new Schema<IMentalWellbeingPractice>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
      index: true,
    },
    category: {
      type: String,
      required: [true, "Practice category is required"],
      enum: ["yoga", "meditation", "acupressure", "breathing", "grounding"],
    },
    practiceKey: {
      type: String,
      required: [true, "Practice key is required"],
      trim: true,
      maxlength: 80,
    },
    title: {
      type: String,
      required: [true, "Practice title is required"],
      trim: true,
      maxlength: 120,
    },
    durationMinutes: {
      type: Number,
      required: [true, "Duration is required"],
      min: 1,
      max: 180,
    },
    completedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "mw_practice_sessions",
  }
);

mentalWellbeingPracticeSchema.index({ userId: 1, completedAt: -1 });
mentalWellbeingPracticeSchema.index({ userId: 1, category: 1, completedAt: -1 });

const MentalWellbeingPractice: Model<IMentalWellbeingPractice> =
  (mongoose.models.MentalWellbeingPractice as
    | Model<IMentalWellbeingPractice>
    | undefined) ??
  mongoose.model<IMentalWellbeingPractice>(
    "MentalWellbeingPractice",
    mentalWellbeingPracticeSchema
  );

export default MentalWellbeingPractice;
