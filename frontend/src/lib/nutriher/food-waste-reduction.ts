/**
 * Feature 11: Food Waste Reduction AI
 * Suggests zero-waste recipes using ingredients already at home or nearing expiry.
 */
import { askGrokNutritionText, isGrokConfigured } from "./grok";

export interface ZeroWasteRecipe {
  title: string;
  timeMinutes: number;
  uses: string[];
  steps: string;
  storageTip: string;
}

export interface WasteReductionResult {
  provider: "grok" | "fallback";
  grokConfigured: boolean;
  recipes: ZeroWasteRecipe[];
  aiNote: string;
}

const OFFLINE_RECIPES: {
  match: string[];
  recipe: ZeroWasteRecipe;
}[] = [
  {
    match: ["spinach", "palak", "greens", "coriander", "methi"],
    recipe: {
      title: "Quick Greens Dal or Paratha Stuffing",
      timeMinutes: 20,
      uses: ["leafy greens", "dal or wheat flour", "garlic/cumin"],
      steps:
        "Wash and finely chop wilting greens, sauté with cumin-garlic for 3 minutes, and fold directly into cooked dal or knead into soft whole-wheat roti dough.",
      storageTip: "Wrap damp greens lightly in a dry cotton cloth inside a box to keep them crisp longer.",
    },
  },
  {
    match: ["banana", "overripe banana", "milk", "oats"],
    recipe: {
      title: "Overripe Banana Oat Pancakes / Warm Porridge",
      timeMinutes: 15,
      uses: ["ripe bananas", "oats", "milk or curd"],
      steps:
        "Mash spotty bananas with oats, a pinch of cinnamon, and milk/water to make cozy porridge or pan-cooked breakfast pancakes.",
      storageTip: "Peel and freeze extra ripe bananas in slices for future smoothies.",
    },
  },
  {
    match: ["rice", "leftover rice", "carrot", "peas", "veggies"],
    recipe: {
      title: "5-Minute Lemon Veggie Fried Rice / Poha-Style Bowl",
      timeMinutes: 12,
      uses: ["leftover rice", "chopped veggies", "lemon & turmeric"],
      steps:
        "Reheat rice thoroughly with turmeric, mustard seeds, and finely diced vegetables nearing expiry. Finish with fresh lemon juice.",
      storageTip: "Always cool cooked rice quickly and refrigerate; reheat steaming hot within 24 hours.",
    },
  },
  {
    match: ["tomato", "onion", "bread", "curd", "yogurt"],
    recipe: {
      title: "Savory Curd Toast / Spiced Tomato Chutney",
      timeMinutes: 15,
      uses: ["soft tomatoes", "onion", "curd or bread"],
      steps:
        "Simmer soft tomatoes with garlic and chili into a 2-day tangy chutney, or mix herbs into curd to spread over toasted bread.",
      storageTip: "Store fresh tomatoes stem-side up away from direct sunlight.",
    },
  },
  {
    match: ["roti", "chapati", "leftover roti"],
    recipe: {
      title: "Crispy Masala Roti Strips or Veggie Roll",
      timeMinutes: 10,
      uses: ["day-old roti", "any cooked sabzi or dal"],
      steps:
        "Slice leftover rotis into strips and pan-toast lightly with cumin and turmeric, or roll with warm spiced chickpeas/eggs for an instant wrap.",
      storageTip: "Keep cooled rotis wrapped in parchment/cloth to prevent drying out.",
    },
  },
  {
    match: ["paneer", "tofu", "capsicum", "bell pepper"],
    recipe: {
      title: "One-Pan Bhurji Scramble",
      timeMinutes: 15,
      uses: ["paneer or tofu", "peppers/onions", "tomato"],
      steps:
        "Crumble paneer or tofu into a skillet with chopped vegetables nearing expiry, turmeric, and coriander leaves.",
      storageTip: "Submerge opened fresh paneer in clean drinking water in the fridge (change water daily).",
    },
  },
];

export async function generateWasteReductionIdeas(
  ingredients: string[],
  expiringSoon: string[]
): Promise<WasteReductionResult> {
  const cleanedAll = [...expiringSoon, ...ingredients]
    .map((s) => s.trim())
    .filter(Boolean);

  const configured = isGrokConfigured();
  if (configured && cleanedAll.length > 0) {
    const result = await askGrokNutritionText(
      "You are a practical zero-waste home cooking assistant inside WellHer. Reply with 3 concise, safe, food-waste-reducing recipe ideas using the user's expiring/available ingredients. Prioritize food safety (never suggest using spoiled/moldy foods). Format cleanly as JSON array: [{title, timeMinutes, uses, steps, storageTip}].",
      `Expiring soon: ${expiringSoon.join(", ") || "None listed"}\nOther ingredients on hand: ${ingredients.join(", ") || "Basic pantry"}`
    );

    if (result.ok) {
      try {
        const cleaned = result.text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
        const parsed = JSON.parse(cleaned) as ZeroWasteRecipe[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return {
            provider: "grok",
            grokConfigured: true,
            recipes: parsed.slice(0, 4),
            aiNote: "Generated live via Grok AI prioritizing ingredients expiring soon.",
          };
        }
      } catch {
        // Fall through to deterministic recipe matcher
      }
    }
  }

  const lowerTokens = cleanedAll.map((s) => s.toLowerCase());
  const matched = OFFLINE_RECIPES.filter((entry) =>
    entry.match.some((kw) => lowerTokens.some((tok) => tok.includes(kw) || kw.includes(tok)))
  ).map((e) => e.recipe);

  const recipes =
    matched.length > 0
      ? matched.slice(0, 4)
      : OFFLINE_RECIPES.slice(0, 3).map((e) => e.recipe);

  return {
    provider: "fallback",
    grokConfigured: configured,
    recipes,
    aiNote: configured
      ? "Matched using built-in zero-waste recipes (live AI response could not be parsed)."
      : "Using built-in zero-waste kitchen matcher — add XAI_API_KEY in frontend/.env.local to unlock live Grok AI recipes. Always discard moldy or foul-smelling foods.",
  };
}
