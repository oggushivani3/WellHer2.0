/**
 * Feature 9: Smart Food Substitution
 * Filters ingredient & meal swaps by dietary need, nutrition goal, and budget tier.
 */
import type { BudgetTier } from "@/lib/nutritech/meal-planner";

export interface DetailedSubstitution {
  original: string;
  category: "Protein" | "Grain" | "Dairy" | "Greens" | "Fats & Nuts" | "Snack";
  swaps: {
    name: string;
    nutritionBenefit: string;
    budget: BudgetTier;
    tags: string[];
  }[];
}

export const DETAILED_SUBSTITUTIONS: DetailedSubstitution[] = [
  {
    original: "Paneer",
    category: "Protein",
    swaps: [
      { name: "Firm Tofu", nutritionBenefit: "Similar protein, dairy-free, lower saturated fat", budget: "moderate", tags: ["Vegan", "Dairy-free"] },
      { name: "Boiled Chickpeas / Rajma", nutritionBenefit: "Adds plant fiber + iron", budget: "low", tags: ["Vegan", "Budget-friendly"] },
      { name: "Boiled Eggs", nutritionBenefit: "Complete protein + Vitamin B12", budget: "low", tags: ["Eggetarian", "Budget-friendly"] },
    ],
  },
  {
    original: "Whole-Wheat Roti",
    category: "Grain",
    swaps: [
      { name: "Jowar (Sorghum) Roti", nutritionBenefit: "Naturally gluten-free, rich in fiber", budget: "low", tags: ["Gluten-free", "Vegan"] },
      { name: "Ragi (Finger Millet) Roti/Dosa", nutritionBenefit: "Higher calcium support", budget: "low", tags: ["Gluten-free", "Vegan"] },
      { name: "Steamed Idli", nutritionBenefit: "Gentle fermented carbohydrates", budget: "low", tags: ["Gluten-free", "Vegan"] },
    ],
  },
  {
    original: "Dairy Milk",
    category: "Dairy",
    swaps: [
      { name: "Fortified Soy Milk", nutritionBenefit: "Closest protein match to dairy milk", budget: "moderate", tags: ["Vegan", "Dairy-free"] },
      { name: "Fortified Oat Milk", nutritionBenefit: "Creamy texture for oats & smoothies", budget: "moderate", tags: ["Vegan", "Dairy-free"] },
      { name: "Plain Curd / Dahi", nutritionBenefit: "Probiotic cultures, gentler for some stomachs", budget: "low", tags: ["Vegetarian", "Budget-friendly"] },
    ],
  },
  {
    original: "Spinach (Palak)",
    category: "Greens",
    swaps: [
      { name: "Methi (Fenugreek Leaves)", nutritionBenefit: "Seasonal iron + fiber alternative", budget: "low", tags: ["Vegan", "Budget-friendly"] },
      { name: "Amaranth (Chaulai / Thotakura)", nutritionBenefit: "Calcium & folate-rich leafy green", budget: "low", tags: ["Vegan", "Budget-friendly"] },
      { name: "Broccoli", nutritionBenefit: "Vitamin C + fiber boost", budget: "moderate", tags: ["Vegan", "Gluten-free"] },
    ],
  },
  {
    original: "Almonds",
    category: "Fats & Nuts",
    swaps: [
      { name: "Roasted Peanuts", nutritionBenefit: "Affordable protein & healthy fats", budget: "low", tags: ["Vegan", "Budget-friendly"] },
      { name: "Roasted Sunflower / Pumpkin Seeds", nutritionBenefit: "Nut-free crunch + iron/magnesium", budget: "moderate", tags: ["Vegan", "Nut-free"] },
      { name: "Roasted Chana", nutritionBenefit: "Nut-free, lower fat, high fiber snack", budget: "low", tags: ["Vegan", "Nut-free", "Budget-friendly"] },
    ],
  },
  {
    original: "Avocado",
    category: "Fats & Nuts",
    swaps: [
      { name: "Peanut Butter (unsweetened)", nutritionBenefit: "Creamy healthy fats & protein", budget: "low", tags: ["Vegan", "Budget-friendly"] },
      { name: "Hummus (chickpea sesame dip)", nutritionBenefit: "Healthy fats + extra fiber", budget: "moderate", tags: ["Vegan", "Dairy-free"] },
      { name: "Flaxseed Chutney Powder", nutritionBenefit: "Plant omega-3 (ALA) boost with idli/roti", budget: "low", tags: ["Vegan", "Nut-free", "Budget-friendly"] },
    ],
  },
];
