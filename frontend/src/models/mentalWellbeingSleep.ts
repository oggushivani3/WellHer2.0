import mongoose, { Schema, type HydratedDocument, type Model } from "mongoose";

export interface IMentalWellbeingSleep {
  userId: mongoose.Types.ObjectId;
  dateKey: string; // YYYY-MM-DD
  bedtime: string; // HH:mm
  wakeTime: string; // HH:mm
  durationMinutes: number;
  qualityScore: number; // 1–100
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export type MentalWellbeingSleepDocument =
  HydratedDocument<IMentalWellbeingSleep>;

const mentalWellbeingSleepSchema = new Schema<IMentalWellbeingSleep>(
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
    bedtime: {
      type: String,
      required: [true, "Bedtime is required"],
      match: [/^\d{2}:\d{2}$/, "bedtime must be HH:mm"],
    },
    wakeTime: {
      type: String,
      required: [true, "Wake-up time is required"],
      match: [/^\d{2}:\d{2}$/, "wakeTime must be HH:mm"],
    },
    durationMinutes: {
      type: Number,
      required: [true, "Sleep duration is required"],
      min: 30,
      max: 1080,
    },
    qualityScore: {
      type: Number,
      required: [true, "Sleep quality score is required"],
      min: 1,
      max: 100,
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
    collection: "mw_sleep_records",
  }
);

mentalWellbeingSleepSchema.index({ userId: 1, dateKey: 1 }, { unique: true });
mentalWellbeingSleepSchema.index({ userId: 1, dateKey: -1 });

const MentalWellbeingSleep: Model<IMentalWellbeingSleep> =
  (mongoose.models.MentalWellbeingSleep as
    | Model<IMentalWellbeingSleep>
    | undefined) ??
  mongoose.model<IMentalWellbeingSleep>(
    "MentalWellbeingSleep",
    mentalWellbeingSleepSchema
  );

export default MentalWellbeingSleep;
