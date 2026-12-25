import mongoose, { Schema, type HydratedDocument, type Model } from "mongoose";

export interface IMentalWellbeingJournal {
  userId: mongoose.Types.ObjectId;
  title: string;
  content: string;
  tags: string[];
  promptUsed: string;
  createdAt: Date;
  updatedAt: Date;
}

export type MentalWellbeingJournalDocument =
  HydratedDocument<IMentalWellbeingJournal>;

const mentalWellbeingJournalSchema = new Schema<IMentalWellbeingJournal>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
      index: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: 120,
    },
    content: {
      type: String,
      required: [true, "Journal content is required"],
      trim: true,
      maxlength: 8000,
    },
    tags: {
      type: [String],
      default: [],
    },
    promptUsed: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
  },
  {
    timestamps: true,
    collection: "mw_journal_entries",
  }
);

mentalWellbeingJournalSchema.index({ userId: 1, createdAt: -1 });
mentalWellbeingJournalSchema.index({ userId: 1, tags: 1 });

const MentalWellbeingJournal: Model<IMentalWellbeingJournal> =
  (mongoose.models.MentalWellbeingJournal as
    | Model<IMentalWellbeingJournal>
    | undefined) ??
  mongoose.model<IMentalWellbeingJournal>(
    "MentalWellbeingJournal",
    mentalWellbeingJournalSchema
  );

export default MentalWellbeingJournal;
