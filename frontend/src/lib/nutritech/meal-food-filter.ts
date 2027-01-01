import type { FoodItemDTO, MealType } from "@/types/nutrition";

export type IndianSubFilter =
  | "all"
  | "rice_combo"
  | "curries"
  | "tiffin"
  | "snacks";

export type InternationalSubFilter = "all" | "meals" | "breakfast" | "snacks";

const BREAKFAST_PATTERNS =
  /idli|dosa|poha|upma|oats|oatmeal|toast|chilla|cheela|pancake|berries|boiled egg|toned milk|greek yogurt|pesarattu|uttapam|paratha|vada|chai/i;

const LUNCH_DINNER_PATTERNS =
  /rice|pulao|biryani|roti|chapati|phulka|bhakri|mudde|paratha|pav bhaji|khichdi|dal|sambar|rasam|curry|masala|sabzi|rajma|chana masala|bhurji|grilled chicken|butter chicken|palak paneer|chickpea vegetable salad|raita|curd|dahi|buttermilk/i;

const SNACK_PATTERNS =
  /roasted chana|makhana|samosa|pakora|bhajji|pani puri|bhel|vada|chai|sattu|almond|badam|banana|apple|berries|buttermilk|chaas|curd|dahi|greek yogurt|peanut butter|milk|snack|nut/i;

const RICE_BASE_PATTERNS =
  /cooked white rice|cooked brown rice|jeera rice|vegetable pulao|\brice\b/i;

const EXCLUDE_RICE_BASE_PATTERNS =
  /poha|idli|dosa|flattened|khichdi|milk|pudding|kheer|biryani|curd rice|lemon rice|tomato rice|fried rice/i;

const CURRY_SIDE_PATTERNS =
  /curry|dal|sambar|rasam|rajma|masala|sabzi|bhurji|raita|curd|dahi/i;

export function isRiceBaseFood(food: FoodItemDTO): boolean {
  const text = `${food.name} ${food.category}`;
  if (EXCLUDE_RICE_BASE_PATTERNS.test(food.name)) return false;
  return (
    RICE_BASE_PATTERNS.test(food.name) &&
    (food.category === "Grain & Cereal" || /pulao/i.test(text))
  );
}

export function isCurryOrSideFood(food: FoodItemDTO): boolean {
  if (isRiceBaseFood(food)) return false;
  if (/roti|chapati|idli|dosa|poha|upma|toast|oats|banana|apple|berries|almond|roasted chana/i.test(food.name)) {
    return false;
  }
  return (
    food.category === "Dal & Legume" ||
    CURRY_SIDE_PATTERNS.test(food.name)
  );
}

export function matchesMealType(food: FoodItemDTO, mealType: MealType): boolean {
  // User-created custom foods should always remain easy to find.
  if (food.isCustom) return true;

  const text = `${food.name} ${food.category}`;
  if (mealType === "breakfast") {
    return BREAKFAST_PATTERNS.test(text) || food.category === "Fruit";
  }
  if (mealType === "lunch" || mealType === "dinner") {
    return LUNCH_DINNER_PATTERNS.test(text);
  }
  // snack
  return (
    SNACK_PATTERNS.test(text) ||
    food.category === "Snack" ||
    food.category === "Fruit" ||
    food.category === "Nut & Seed" ||
    food.category === "Beverage"
  );
}

export function matchesIndianSubFilter(
  food: FoodItemDTO,
  subFilter: IndianSubFilter
): boolean {
  if (subFilter === "all") return true;
  if (subFilter === "rice_combo") return isRiceBaseFood(food) || isCurryOrSideFood(food);
  if (subFilter === "curries") return isCurryOrSideFood(food);
  if (subFilter === "tiffin") return /idli|dosa|poha|upma|chilla|roti|pesarattu|uttapam|paratha|vada|bhakri|mudde/i.test(food.name);
  // snacks
  return (
    /roasted chana|makhana|samosa|pakora|bhajji|pani puri|bhel|vada|chai|sattu|buttermilk|chaas|curd|dahi|banana|apple|almond|milk|raita/i.test(
      food.name
    ) ||
    food.category === "Snack" ||
    food.category === "Fruit" ||
    food.category === "Beverage"
  );
}

export function matchesInternationalSubFilter(
  food: FoodItemDTO,
  subFilter: InternationalSubFilter
): boolean {
  if (subFilter === "all") return true;
  if (subFilter === "meals") {
    return /grilled chicken|salad|brown rice|white rice|boiled egg/i.test(food.name);
  }
  if (subFilter === "breakfast") {
    return /oats|toast|boiled egg|greek yogurt|berries|banana|milk/i.test(food.name);
  }
  // snacks
  return /greek yogurt|berries|banana|apple|almond|peanut butter|milk|curd/i.test(
    food.name
  );
}

function getMealPriorityScore(food: FoodItemDTO, mealType: MealType): number {
  let score = 0;
  if (food.isCustom) score += 40;
  if (matchesMealType(food, mealType)) score += 100;

  if (mealType === "lunch" || mealType === "dinner") {
    if (isRiceBaseFood(food)) score += 30;
    else if (/tomato curry|chicken curry|dal tadka|palak dal|sambar|mixed vegetable curry/i.test(food.name)) {
      score += 25;
    } else if (isCurryOrSideFood(food)) score += 20;
    else if (/roti|chapati|khichdi/i.test(food.name)) score += 18;
  } else if (mealType === "breakfast") {
    if (/idli|dosa|poha|upma|oats|avocado|chilla/i.test(food.name)) score += 25;
  } else if (mealType === "snack") {
    if (/roasted chana|almond|peanut butter|buttermilk|banana|apple/i.test(food.name)) {
      score += 25;
    }
  }
  return score;
}

export function sortFoodsForMeal(
  foods: FoodItemDTO[],
  mealType: MealType
): FoodItemDTO[] {
  return [...foods].sort((a, b) => {
    const diff =
      getMealPriorityScore(b, mealType) - getMealPriorityScore(a, mealType);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name);
  });
}
