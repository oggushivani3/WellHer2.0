import mongoose, { Schema, type Model, type HydratedDocument } from "mongoose";

export type MealAssistantMode =
  | "ask"
  | "generate_plan"
  | "modify_meal"
  | "food_scan";

export interface IMealAssistantSession {
  userId: mongoose.Types.ObjectId;
  mode: MealAssistantMode;
  promptSummary: string;
  responseSummary: string;
  usedAiProvider: string;
  createdAt: Date;
  updatedAt: Date;
}

export type MealAssistantSessionDocument =
  HydratedDocument<IMealAssistantSession>;

const mealAssistantSessionSchema = new Schema<IMealAssistantSession>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    mode: {
      type: String,
      enum: ["ask", "generate_plan", "modify_meal", "food_scan"],
      required: true,
    },
    promptSummary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 600,
    },
    responseSummary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4000,
    },
    usedAiProvider: {
      type: String,
      trim: true,
      maxlength: 60,
      default: "fallback",
    },
  },
  {
    timestamps: true,
    collection: "meal_assistant_sessions",
  }
);

const MealAssistantSession: Model<IMealAssistantSession> =
  (mongoose.models.MealAssistantSession as
    | Model<IMealAssistantSession>
    | undefined) ??
  mongoose.model<IMealAssistantSession>(
    "MealAssistantSession",
    mealAssistantSessionSchema
  );

export default MealAssistantSession;
