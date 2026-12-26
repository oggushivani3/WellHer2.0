import mongoose, { Schema, type Model, type HydratedDocument } from "mongoose";
import type { CuisineTag, FoodCategory } from "@/types/nutrition";

export interface IFoodItem {
  name: string;
  normalizedName: string;
  aliases: string[];
  category: FoodCategory;
  cuisineTag: CuisineTag;
  servingLabel: string;
  servingGrams: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sugarG: number;
  sodiumMg: number;
  ironMg: number;
  calciumMg: number;
  source: string;
  isVerified: boolean;
  isStarter: boolean;
  createdByUserId: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

export type FoodItemDocument = HydratedDocument<IFoodItem>;

const foodItemSchema = new Schema<IFoodItem>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    normalizedName: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    aliases: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      enum: [
        "Grain & Cereal",
        "Dal & Legume",
        "Vegetable",
        "Fruit",
        "Dairy & Alternative",
        "Protein & Egg",
        "Nut & Seed",
        "Beverage",
        "Prepared Meal",
        "Snack",
      ],
      default: "Prepared Meal",
    },
    cuisineTag: {
      type: String,
      enum: ["Indian", "International", "Both"],
      default: "Both",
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
      max: 2000,
    },
    calories: { type: Number, required: true, min: 0 },
    proteinG: { type: Number, required: true, min: 0 },
    carbsG: { type: Number, required: true, min: 0 },
    fatG: { type: Number, required: true, min: 0 },
    fiberG: { type: Number, default: 0, min: 0 },
    sugarG: { type: Number, default: 0, min: 0 },
    sodiumMg: { type: Number, default: 0, min: 0 },
    ironMg: { type: Number, default: 0, min: 0 },
    calciumMg: { type: Number, default: 0, min: 0 },
    source: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isStarter: {
      type: Boolean,
      default: false,
      index: true,
    },
    createdByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "food_items",
  }
);

foodItemSchema.index(
  { normalizedName: 1, isStarter: 1 },
  { unique: true, partialFilterExpression: { isStarter: true } }
);

const FoodItem: Model<IFoodItem> =
  (mongoose.models.FoodItem as Model<IFoodItem> | undefined) ??
  mongoose.model<IFoodItem>("FoodItem", foodItemSchema);

export default FoodItem;
