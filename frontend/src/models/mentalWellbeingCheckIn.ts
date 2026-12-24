import mongoose, { Schema, type HydratedDocument, type Model } from "mongoose";
import type { MoodType } from "@/types/mentalWellbeing";

export interface IMentalWellbeingCheckIn {
  userId: mongoose.Types.ObjectId;
  dateKey: string; // YYYY-MM-DD in user's timezone
  mood: MoodType;
  stressLevel: number; // 1–5
  energyLevel: number; // 1–5
  tags: string[];
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export type MentalWellbeingCheckInDocument =
  HydratedDocument<IMentalWellbeingCheckIn>;

const mentalWellbeingCheckInSchema = new Schema<IMentalWellbeingCheckIn>(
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
    mood: {
      type: String,
      required: [true, "Mood is required"],
      enum: ["happy", "calm", "neutral", "sad", "stressed", "anxious"],
    },
    stressLevel: {
      type: Number,
      required: [true, "Stress level is required"],
      min: 1,
      max: 5,
    },
    energyLevel: {
      type: Number,
      required: [true, "Energy level is required"],
      min: 1,
      max: 5,
    },
    tags: {
      type: [String],
      default: [],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
  },
  {
    timestamps: true,
    collection: "mw_check_ins",
  }
);

// Prevent duplicate daily check-ins for the same user on the same date.
mentalWellbeingCheckInSchema.index({ userId: 1, dateKey: 1 }, { unique: true });
mentalWellbeingCheckInSchema.index({ userId: 1, dateKey: -1 });

const MentalWellbeingCheckIn: Model<IMentalWellbeingCheckIn> =
  (mongoose.models.MentalWellbeingCheckIn as
    | Model<IMentalWellbeingCheckIn>
    | undefined) ??
  mongoose.model<IMentalWellbeingCheckIn>(
    "MentalWellbeingCheckIn",
    mentalWellbeingCheckInSchema
  );

export default MentalWellbeingCheckIn;
