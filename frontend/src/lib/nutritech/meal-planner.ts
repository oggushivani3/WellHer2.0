import type { CuisineTag, LifeStage, MealType } from "@/types/nutrition";

export type BudgetTier = "low" | "moderate" | "flexible";

export interface GeneratedMealItem {
  mealType: MealType;
  title: string;
  description: string;
  estimatedCalories: number | null;
  tags: string[];
}

export interface GeneratedMealDay {
  dayLabel: string;
  meals: GeneratedMealItem[];
}

export interface MealPlanSummaryDTO {
  id: string;
  title: string;
  planType: "daily" | "weekly";
  lifeStage: LifeStage;
  budgetTier: BudgetTier;
  dietaryTags: string[];
  notes: string;
  days: GeneratedMealDay[];
  source: "manual" | "template" | "ai";
  createdAt: string;
  updatedAt: string;
}

interface MealTemplate {
  mealType: MealType;
  title: string;
  description: string;
  estimatedCalories: number;
  cuisine: "Indian" | "International" | "Both";
  budget: BudgetTier[];
  isVegan: boolean;
  isVegetarian: boolean;
  containsEgg: boolean;
  containsDairy: boolean;
  containsGluten: boolean;
  containsNuts: boolean;
  containsSoy: boolean;
  keywords: string[];
  tags: string[];
}

const MEAL_TEMPLATES: MealTemplate[] = [
  // Breakfast
  {
    mealType: "breakfast",
    title: "Steamed Idli with Vegetable Sambar",
    description: "2–3 soft idlis paired with warm lentil-veggie sambar and fresh mint chutney.",
    estimatedCalories: 280,
    cuisine: "Indian",
    budget: ["low", "moderate", "flexible"],
    isVegan: true,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: false,
    containsGluten: false,
    containsNuts: false,
    containsSoy: false,
    keywords: ["idli", "sambar", "rice", "lentil", "dal"],
    tags: ["Indian", "Iron-friendly", "High-fiber"],
  },
  {
    mealType: "breakfast",
    title: "Vegetable Poha with Lemon",
    description: "Flattened rice tossed with peas, onion, turmeric, coriander, and a squeeze of lemon.",
    estimatedCalories: 260,
    cuisine: "Indian",
    budget: ["low", "moderate", "flexible"],
    isVegan: true,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: false,
    containsGluten: false,
    containsNuts: false,
    containsSoy: false,
    keywords: ["poha", "flattened rice", "lemon", "peas"],
    tags: ["Indian", "Quick", "Iron-friendly"],
  },
  {
    mealType: "breakfast",
    title: "Moong Dal Chilla & Mint Chutney",
    description: "Savory protein-rich yellow moong lentil pancakes with grated carrot and spinach.",
    estimatedCalories: 290,
    cuisine: "Indian",
    budget: ["low", "moderate", "flexible"],
    isVegan: true,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: false,
    containsGluten: false,
    containsNuts: false,
    containsSoy: false,
    keywords: ["moong", "dal", "chilla", "spinach", "carrot"],
    tags: ["Indian", "Protein-rich", "Gluten-free"],
  },
  {
    mealType: "breakfast",
    title: "Rolled Oats Porridge with Banana & Seeds",
    description: "Warm oats simmered with fortified plant milk or dairy milk, sliced banana, and pumpkin seeds.",
    estimatedCalories: 310,
    cuisine: "International",
    budget: ["low", "moderate", "flexible"],
    isVegan: true,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: false,
    containsGluten: false,
    containsNuts: false,
    containsSoy: false,
    keywords: ["oats", "banana", "milk", "seeds"],
    tags: ["International", "Fiber", "Gentle"],
  },
  {
    mealType: "breakfast",
    title: "Whole-Wheat Avocado & Tomato Toast",
    description: "Mashed avocado with cracked pepper and fresh tomato slices on toasted whole-wheat bread.",
    estimatedCalories: 295,
    cuisine: "International",
    budget: ["flexible", "moderate"],
    isVegan: true,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: false,
    containsGluten: true,
    containsNuts: false,
    containsSoy: false,
    keywords: ["avocado", "toast", "wheat", "tomato"],
    tags: ["International", "Healthy fats"],
  },
  {
    mealType: "breakfast",
    title: "Boiled Eggs & Vegetable Upma",
    description: "2 boiled eggs alongside a warm bowl of mixed-vegetable semolina upma.",
    estimatedCalories: 340,
    cuisine: "Both",
    budget: ["low", "moderate", "flexible"],
    isVegan: false,
    isVegetarian: false,
    containsEgg: true,
    containsDairy: false,
    containsGluten: true,
    containsNuts: false,
    containsSoy: false,
    keywords: ["egg", "upma", "semolina", "sooji"],
    tags: ["Protein-rich", "Egg"],
  },
  // Lunch
  {
    mealType: "lunch",
    title: "Palak Dal, Steamed Rice & Cucumber Salad",
    description: "Spinach yellow lentils paired with cooked rice and lemon-dressed cucumber-tomato salad.",
    estimatedCalories: 430,
    cuisine: "Indian",
    budget: ["low", "moderate", "flexible"],
    isVegan: true,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: false,
    containsGluten: false,
    containsNuts: false,
    containsSoy: false,
    keywords: ["palak", "spinach", "dal", "rice", "cucumber"],
    tags: ["Indian", "Iron + Vit C", "Budget-friendly"],
  },
  {
    mealType: "lunch",
    title: "Rajma Masala & Millet/Rice Bowl",
    description: "Home-style kidney bean curry served with warm rice or millet and fresh salad.",
    estimatedCalories: 460,
    cuisine: "Indian",
    budget: ["low", "moderate", "flexible"],
    isVegan: true,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: false,
    containsGluten: false,
    containsNuts: false,
    containsSoy: false,
    keywords: ["rajma", "kidney beans", "rice", "millet"],
    tags: ["Indian", "High-fiber", "Protein-rich"],
  },
  {
    mealType: "lunch",
    title: "Paneer Bhurji, 2 Rotis & Plain Curd",
    description: "Lightly spiced crumbled paneer with capsicum, whole-wheat phulkas, and probiotic dahi.",
    estimatedCalories: 490,
    cuisine: "Indian",
    budget: ["moderate", "flexible"],
    isVegan: false,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: true,
    containsGluten: true,
    containsNuts: false,
    containsSoy: false,
    keywords: ["paneer", "roti", "wheat", "curd", "dairy"],
    tags: ["Indian", "Calcium-rich", "Protein-rich"],
  },
  {
    mealType: "lunch",
    title: "Mediterranean Chickpea Veggie Bowl",
    description: "Boiled chickpeas, cucumber, roasted carrots, leafy greens, olive oil & lemon dressing.",
    estimatedCalories: 420,
    cuisine: "International",
    budget: ["low", "moderate", "flexible"],
    isVegan: true,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: false,
    containsGluten: false,
    containsNuts: false,
    containsSoy: false,
    keywords: ["chickpea", "chana", "salad", "greens", "lemon"],
    tags: ["International", "Gluten-free", "High-fiber"],
  },
  {
    mealType: "lunch",
    title: "Grilled Chicken & Brown Rice Plate",
    description: "Herb-grilled chicken breast with sautéed seasonal veggies and cooked rice.",
    estimatedCalories: 480,
    cuisine: "Both",
    budget: ["moderate", "flexible"],
    isVegan: false,
    isVegetarian: false,
    containsEgg: false,
    containsDairy: false,
    containsGluten: false,
    containsNuts: false,
    containsSoy: false,
    keywords: ["chicken", "rice", "vegetables"],
    tags: ["High-protein", "Gluten-free"],
  },
  // Dinner
  {
    mealType: "dinner",
    title: "Warm Vegetable Moong Khichdi",
    description: "Soothing one-pot rice and yellow moong dal simmered with carrot, beans, and cumin.",
    estimatedCalories: 360,
    cuisine: "Indian",
    budget: ["low", "moderate", "flexible"],
    isVegan: true,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: false,
    containsGluten: false,
    containsNuts: false,
    containsSoy: false,
    keywords: ["khichdi", "moong", "rice", "dal", "carrot"],
    tags: ["Indian", "Easy to digest", "One-pot"],
  },
  {
    mealType: "dinner",
    title: "Dal Tadka, Seasonal Sabzi & 2 Rotis",
    description: "Classic homestyle yellow lentils with sautéed seasonal greens and soft whole-wheat rotis.",
    estimatedCalories: 410,
    cuisine: "Indian",
    budget: ["low", "moderate", "flexible"],
    isVegan: true,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: false,
    containsGluten: true,
    containsNuts: false,
    containsSoy: false,
    keywords: ["dal", "roti", "sabzi", "wheat"],
    tags: ["Indian", "Comfort meal", "Balanced"],
  },
  {
    mealType: "dinner",
    title: "Lentil & Carrot Soup with Whole-Grain Toast",
    description: "Creamy spiced red-lentil soup blended with carrots and served with crisp toast.",
    estimatedCalories: 350,
    cuisine: "International",
    budget: ["low", "moderate", "flexible"],
    isVegan: true,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: false,
    containsGluten: true,
    containsNuts: false,
    containsSoy: false,
    keywords: ["lentil", "soup", "carrot", "toast", "wheat"],
    tags: ["International", "Warm & light"],
  },
  {
    mealType: "dinner",
    title: "Tofu & Mixed Vegetable Stir-Fry with Rice",
    description: "Lightly seared tofu with broccoli, bell pepper, garlic, and steamed rice.",
    estimatedCalories: 390,
    cuisine: "International",
    budget: ["moderate", "flexible"],
    isVegan: true,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: false,
    containsGluten: false,
    containsNuts: false,
    containsSoy: true,
    keywords: ["tofu", "soy", "rice", "broccoli", "pepper"],
    tags: ["International", "Plant protein"],
  },
  {
    mealType: "dinner",
    title: "Egg Curry with Steamed Rice & Greens",
    description: "2 simmered eggs in light tomato-onion gravy with steamed rice and greens.",
    estimatedCalories: 420,
    cuisine: "Indian",
    budget: ["low", "moderate", "flexible"],
    isVegan: false,
    isVegetarian: false,
    containsEgg: true,
    containsDairy: false,
    containsGluten: false,
    containsNuts: false,
    containsSoy: false,
    keywords: ["egg", "curry", "rice", "tomato"],
    tags: ["Indian", "Budget-friendly", "Protein-rich"],
  },
  // Snacks
  {
    mealType: "snack",
    title: "Roasted Chana & Fresh Seasonal Fruit",
    description: "A crunchy handful of roasted chickpeas paired with an apple, pear, or guava.",
    estimatedCalories: 185,
    cuisine: "Indian",
    budget: ["low", "moderate", "flexible"],
    isVegan: true,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: false,
    containsGluten: false,
    containsNuts: false,
    containsSoy: false,
    keywords: ["chana", "chickpea", "fruit", "apple"],
    tags: ["Budget-friendly", "Iron-friendly"],
  },
  {
    mealType: "snack",
    title: "Plain Curd / Greek Yogurt with Berries",
    description: "Creamy bowl of yogurt topped with fresh berries or chopped seasonal fruit.",
    estimatedCalories: 165,
    cuisine: "Both",
    budget: ["moderate", "flexible"],
    isVegan: false,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: true,
    containsGluten: false,
    containsNuts: false,
    containsSoy: false,
    keywords: ["curd", "yogurt", "berries", "dairy"],
    tags: ["Calcium-rich", "Gut-friendly"],
  },
  {
    mealType: "snack",
    title: "Banana & Soaked Almonds",
    description: "1 medium banana paired with 8–10 soaked almonds for steady afternoon energy.",
    estimatedCalories: 185,
    cuisine: "Both",
    budget: ["moderate", "flexible"],
    isVegan: true,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: false,
    containsGluten: false,
    containsNuts: true,
    containsSoy: false,
    keywords: ["banana", "almonds", "nuts"],
    tags: ["Quick", "Energy"],
  },
  {
    mealType: "snack",
    title: "Spiced Buttermilk & Puffed Rice Chaat",
    description: "Light cooling chaas or lemon-cucumber puffed rice bowl with fresh coriander.",
    estimatedCalories: 145,
    cuisine: "Indian",
    budget: ["low", "moderate", "flexible"],
    isVegan: true,
    isVegetarian: true,
    containsEgg: false,
    containsDairy: false,
    containsGluten: false,
    containsNuts: false,
    containsSoy: false,
    keywords: ["puffed rice", "murmura", "lemon", "cucumber"],
    tags: ["Indian", "Budget-friendly", "Light"],
  },
];

export const BUDGET_GUIDANCE: Record<
  BudgetTier,
  { label: string; principles: string[] }
> = {
  low: {
    label: "Budget-friendly staples",
    principles: [
      "Build meals around local dals, rajma, roasted chana, oats, poha, rice, and eggs (if eaten).",
      "Choose seasonal vegetables and fruits (usually fresher and more affordable than imported produce).",
      "Batch-cook one base dal or khichdi to save both cooking time and fuel.",
    ],
  },
  moderate: {
    label: "Balanced everyday mix",
    principles: [
      "Combine pantry staples with curd/paneer/tofu, leafy greens, and a rotating variety of seasonal fruits.",
      "Keep nuts or seeds in small handful portions alongside affordable roasted chana.",
    ],
  },
  flexible: {
    label: "Flexible variety",
    principles: [
      "Include broader variety across grains (quinoa, millets, oats), berries, avocados, paneer/tofu, and lean proteins.",
      "Focus on freshness and foods you genuinely enjoy rather than expensive 'superfood' labels.",
    ],
  },
};

export interface SubstitutionSuggestion {
  ingredient: string;
  alternatives: string[];
  note: string;
}

export const SMART_SUBSTITUTIONS: SubstitutionSuggestion[] = [
  {
    ingredient: "Paneer",
    alternatives: ["Tofu (firm)", "Hung curd", "Boiled chickpeas / rajma", "Boiled eggs"],
    note: "Good swaps for protein or dairy-free cooking.",
  },
  {
    ingredient: "Almonds",
    alternatives: ["Roasted peanuts", "Roasted chana", "Sunflower or pumpkin seeds"],
    note: "Often easier on the budget while keeping crunch and protein.",
  },
  {
    ingredient: "Spinach (Palak)",
    alternatives: ["Methi (fenugreek leaves)", "Amaranth (chaulai)", "Drumstick leaves", "Broccoli"],
    note: "Rotate leafy greens based on what is fresh locally.",
  },
  {
    ingredient: "Whole-Wheat Roti",
    alternatives: ["Jowar (sorghum) roti", "Bajra / Ragi roti", "Steamed rice or idli"],
    note: "Helpful for gluten-free or millet-focused variety.",
  },
  {
    ingredient: "Dairy Milk",
    alternatives: ["Fortified soy milk", "Fortified oat milk", "Plain curd (if tolerated)"],
    note: "Check labels for added calcium & Vitamin D on plant milks.",
  },
  {
    ingredient: "Avocado",
    alternatives: ["Peanut butter", "Tahini / hummus", "Homemade flax-seed chutney"],
    note: "Delivers healthy fats using pantry-friendly staples.",
  },
];

export const PANTRY_STAPLES = [
  "Dal / Lentils",
  "Rice",
  "Oats",
  "Poha",
  "Whole-wheat flour",
  "Eggs",
  "Paneer / Tofu",
  "Curd / Yogurt",
  "Chickpeas / Rajma",
  "Leafy greens",
  "Banana / Fruit",
  "Peanuts / Almonds",
];

export function suggestPantryMeals(selected: string[]): string[] {
  const has = (name: string) => selected.includes(name);
  const ideas: string[] = [];

  if (has("Dal / Lentils") && has("Rice")) {
    ideas.push("One-pot Moong Dal Khichdi with cumin & seasonal veggies");
  }
  if (has("Dal / Lentils") && has("Leafy greens")) {
    ideas.push("Iron-friendly Palak Dal paired with lemon juice");
  }
  if (has("Oats") && has("Banana / Fruit")) {
    ideas.push("Warm Banana Oats Porridge with a pinch of cinnamon");
  }
  if (has("Poha")) {
    ideas.push("Quick Lemon Vegetable Poha (add peanuts if stocked)");
  }
  if (has("Eggs") && has("Whole-wheat flour")) {
    ideas.push("Whole-wheat Egg Roll / Veggie Omelette Wrap");
  }
  if (has("Paneer / Tofu") && has("Whole-wheat flour")) {
    ideas.push("Lightly spiced Paneer or Tofu Bhurji with soft rotis");
  }
  if (has("Chickpeas / Rajma") && has("Leafy greens")) {
    ideas.push("Protein-packed Chickpea & Greens Lemon Salad");
  }
  if (has("Curd / Yogurt") && has("Banana / Fruit")) {
    ideas.push("Cooling Curd / Yogurt Fruit Bowl (or spiced buttermilk)");
  }
  if (has("Peanuts / Almonds") && has("Banana / Fruit")) {
    ideas.push("Steady-energy Banana + Handful of Nuts snack");
  }

  return ideas;
}

const WEEK_DAYS = [
  "Day 1 (Mon)",
  "Day 2 (Tue)",
  "Day 3 (Wed)",
  "Day 4 (Thu)",
  "Day 5 (Fri)",
  "Day 6 (Sat)",
  "Day 7 (Sun)",
];

function templateAllowed(
  tpl: MealTemplate,
  opts: {
    dietaryPreferences: string[];
    allergies: string[];
    dislikes: string[];
    cuisine: CuisineTag;
  }
): boolean {
  const prefs = opts.dietaryPreferences.map((p) => p.toLowerCase());
  const allergies = opts.allergies.map((a) => a.toLowerCase());
  const dislikes = opts.dislikes.map((d) => d.toLowerCase());

  if (opts.cuisine !== "Both" && tpl.cuisine !== "Both" && tpl.cuisine !== opts.cuisine) {
    return false;
  }
  if (prefs.includes("vegan") && !tpl.isVegan) return false;
  if (prefs.includes("vegetarian") && !tpl.isVegetarian) return false;
  if (prefs.includes("eggetarian") && !tpl.isVegetarian && !tpl.containsEgg) return false;
  if (prefs.includes("dairy-free") && tpl.containsDairy) return false;
  if (prefs.includes("gluten-free") && tpl.containsGluten) return false;

  for (const a of allergies) {
    if (a.includes("dairy") && tpl.containsDairy) return false;
    if ((a.includes("gluten") || a.includes("wheat")) && tpl.containsGluten) return false;
    if (a.includes("egg") && tpl.containsEgg) return false;
    if ((a.includes("nut") || a.includes("peanut") || a.includes("almond")) && tpl.containsNuts) return false;
    if (a.includes("soy") && tpl.containsSoy) return false;
  }

  const hay = `${tpl.title} ${tpl.description} ${tpl.keywords.join(" ")}`.toLowerCase();
  for (const dislike of dislikes) {
    if (dislike && hay.includes(dislike)) return false;
  }

  return true;
}

export function generateTemplateMealPlan(options: {
  planType: "daily" | "weekly";
  lifeStage: LifeStage;
  budgetTier: BudgetTier;
  cuisinePreference: CuisineTag;
  dietaryPreferences: string[];
  allergies: string[];
  dislikes: string[];
  seedOffset?: number;
}): { title: string; days: GeneratedMealDay[]; notes: string } {
  const seed = options.seedOffset ?? 0;
  const numDays = options.planType === "weekly" ? 7 : 1;

  const pickForMeal = (mealType: MealType, dayIdx: number): GeneratedMealItem => {
    const strict = MEAL_TEMPLATES.filter(
      (t) =>
        t.mealType === mealType &&
        t.budget.includes(options.budgetTier) &&
        templateAllowed(t, {
          dietaryPreferences: options.dietaryPreferences,
          allergies: options.allergies,
          dislikes: options.dislikes,
          cuisine: options.cuisinePreference,
        })
    );

    const relaxedCuisine =
      strict.length > 0
        ? strict
        : MEAL_TEMPLATES.filter(
            (t) =>
              t.mealType === mealType &&
              templateAllowed(t, {
                dietaryPreferences: options.dietaryPreferences,
                allergies: options.allergies,
                dislikes: options.dislikes,
                cuisine: "Both",
              })
          );

    const pool =
      relaxedCuisine.length > 0
        ? relaxedCuisine
        : MEAL_TEMPLATES.filter((t) => t.mealType === mealType && t.isVegan);

    const chosen = pool[(dayIdx + seed) % pool.length] ?? pool[0];
    return {
      mealType,
      title: chosen.title,
      description: chosen.description,
      estimatedCalories: chosen.estimatedCalories,
      tags: chosen.tags,
    };
  };

  const days: GeneratedMealDay[] = [];
  for (let d = 0; d < numDays; d++) {
    days.push({
      dayLabel: numDays === 1 ? "Today's Sample Day" : WEEK_DAYS[d],
      meals: [
        pickForMeal("breakfast", d),
        pickForMeal("lunch", d),
        pickForMeal("snack", d),
        pickForMeal("dinner", d),
      ],
    });
  }

  const label = options.planType === "weekly" ? "Weekly" : "Daily";
  return {
    title: `${label} ${options.lifeStage} Plan (${options.budgetTier} tier)`,
    days,
    notes:
      "Generated offline from WellHer educational templates—estimates are approximate and do not include current market prices. Swap any meal freely.",
  };
}
