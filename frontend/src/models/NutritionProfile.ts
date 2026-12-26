import mongoose, { Schema, type Model, type HydratedDocument } from "mongoose";
import {
  DEFAULT_NUTRITION_TARGETS,
  type CuisineTag,
  type LifeStage,
  type PregnancyTrimester,
} from "@/types/nutrition";

export interface INutritionProfile {
  userId: mongoose.Types.ObjectId;
  lifeStage: LifeStage;
  lifeStageConfirmed: boolean;
  trimester: PregnancyTrimester;
  dietaryPreferences: string[];
  allergies: string[];
  dislikes: string[];
  goals: string[];
  cuisinePreference: CuisineTag;
  parentGuardianNote: string;
  dailyCalorieTarget: number;
  dailyProteinTargetG: number;
  dailyCarbsTargetG: number;
  dailyFatTargetG: number;
  dailyFiberTargetG: number;
  dailyWaterTargetMl: number;
  createdAt: Date;
  updatedAt: Date;
}

export type NutritionProfileDocument = HydratedDocument<INutritionProfile>;

const nutritionProfileSchema = new Schema<INutritionProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    lifeStage: {
      type: String,
      enum: [
        "Childhood",
        "Adolescence",
        "Adulthood",
        "Pregnancy",
        "Breastfeeding",
        "Older adulthood",
      ],
      default: "Adulthood",
    },
    lifeStageConfirmed: {
      type: Boolean,
      default: false,
    },
    trimester: {
      type: String,
      enum: ["first", "second", "third", null],
      default: null,
    },
    dietaryPreferences: {
      type: [String],
      default: [],
    },
    allergies: {
      type: [String],
      default: [],
    },
    dislikes: {
      type: [String],
      default: [],
    },
    goals: {
      type: [String],
      default: [],
    },
    cuisinePreference: {
      type: String,
      enum: ["Indian", "International", "Both"],
      default: "Both",
    },
    parentGuardianNote: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
    dailyCalorieTarget: {
      type: Number,
      min: 800,
      max: 6000,
      default: DEFAULT_NUTRITION_TARGETS.dailyCalorieTarget,
    },
    dailyProteinTargetG: {
      type: Number,
      min: 10,
      max: 300,
      default: DEFAULT_NUTRITION_TARGETS.dailyProteinTargetG,
    },
    dailyCarbsTargetG: {
      type: Number,
      min: 20,
      max: 800,
      default: DEFAULT_NUTRITION_TARGETS.dailyCarbsTargetG,
    },
    dailyFatTargetG: {
      type: Number,
      min: 10,
      max: 250,
      default: DEFAULT_NUTRITION_TARGETS.dailyFatTargetG,
    },
    dailyFiberTargetG: {
      type: Number,
      min: 5,
      max: 120,
      default: DEFAULT_NUTRITION_TARGETS.dailyFiberTargetG,
    },
    dailyWaterTargetMl: {
      type: Number,
      min: 500,
      max: 6000,
      default: DEFAULT_NUTRITION_TARGETS.dailyWaterTargetMl,
    },
  },
  {
    timestamps: true,
    collection: "nutrition_profiles",
  }
);

const NutritionProfile: Model<INutritionProfile> =
  (mongoose.models.NutritionProfile as Model<INutritionProfile> | undefined) ??
  mongoose.model<INutritionProfile>("NutritionProfile", nutritionProfileSchema);

export default NutritionProfile;
