/**
 * Feature 12: Nutrition Knowledge Hub
 * Educational women's nutrition topics & Myth vs. Fact cards.
 * Grounded in widely established general public nutrition principles (educational only).
 */

export interface MythFactCard {
  id: string;
  category: "Iron & Energy" | "Carbs & Meals" | "Hydration" | "Life Stages" | "Supplements & Labels";
  myth: string;
  fact: string;
  takeaway: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  keyPoints: string[];
}

export const MYTH_FACT_CARDS: MythFactCard[] = [
  {
    id: "rice-evil",
    category: "Carbs & Meals",
    myth: "Eating rice or roti at dinner automatically causes unhealthy weight gain.",
    fact: "No single traditional staple causes weight gain on its own. Overall meal balance, portion comfort, fiber, protein, movement, and sleep matter far more.",
    takeaway: "Pair rice or roti with dal, veggies, and curd for steady, satisfying energy.",
  },
  {
    id: "iron-lemon",
    category: "Iron & Energy",
    myth: "Plant-based Indian diets can never support good iron levels.",
    fact: "Lentils, leafy greens, poha, rajma, and roasted chana contain non-heme iron. Pairing them with Vitamin C foods (lemon, guava, tomato) noticeably improves absorption.",
    takeaway: "Also leave a short gap between iron-rich meals and strong tea/coffee.",
  },
  {
    id: "skip-meals",
    category: "Carbs & Meals",
    myth: "Skipping breakfast is the fastest healthy shortcut for busy women.",
    fact: "For many women, skipping morning nourishment leads to afternoon fatigue, headaches, and feeling overly hungry later in the day.",
    takeaway: "Even something simple—idli, banana + nuts, boiled egg, or oats—keeps energy steadier.",
  },
  {
    id: "eating-for-two",
    category: "Life Stages",
    myth: "During pregnancy, you must literally double the amount of food you eat.",
    fact: "Nutritional quality matters more than doubling portions. Needs for folate, iron, calcium, protein, and hydration rise gradually across trimesters.",
    takeaway: "Follow your OB-GYN's or midwife's individualized prenatal guidance.",
  },
  {
    id: "eight-glasses-rule",
    category: "Hydration",
    myth: "Everyone needs the exact same 8 glasses of plain water every day.",
    fact: "Hydration needs vary with climate, activity, breastfeeding, and water-rich foods like soups, fruits, and buttermilk.",
    takeaway: "Pale yellow urine and comfortable energy are helpful everyday hydration cues.",
  },
  {
    id: "sugar-free-labels",
    category: "Supplements & Labels",
    myth: "'Diet' or 'sugar-free' packaged snacks are always healthier than homemade food.",
    fact: "Packaged foods labeled 'sugar-free' or 'low-fat' can still be high in sodium, refined starches, or additives.",
    takeaway: "Glance at the full ingredients list and fiber/protein rather than front-of-pack slogans.",
  },
];

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: "gentle-plate",
    title: "Building a Balanced Everyday Plate (Indian & Global)",
    category: "Foundations",
    readTime: "3 min read",
    summary:
      "A calm visual framework—no strict counting needed—for steady energy across work, study, and home days.",
    keyPoints: [
      "Aim for colorful vegetables or fruit alongside most main meals for fiber and micronutrients.",
      "Include a steady protein anchor: dal, rajma, paneer, tofu, curd, eggs, fish, or poultry.",
      "Enjoy traditional grains (roti, rice, idli, millets, oats) without guilt.",
    ],
  },
  {
    id: "iron-calcium",
    title: "Iron & Calcium Pairing Made Simple",
    category: "Women's Nutrients",
    readTime: "3 min read",
    summary:
      "Two cornerstone nutrients across adolescence, adulthood, pregnancy, breastfeeding, and later life.",
    keyPoints: [
      "Vitamin C boosts plant-iron absorption — squeeze lemon onto poha, palak dal, or chana salad.",
      "Ragi (finger millet), curd, milk, paneer, calcium-set tofu, and sesame seeds help cover daily calcium.",
      "Persistent fatigue or suspected deficiency should always be checked with a doctor's blood test.",
    ],
  },
  {
    id: "hydration-rhythm",
    title: "Practical Hydration Beyond Plain Water",
    category: "Daily Habits",
    readTime: "2 min read",
    summary:
      "Easy everyday drinks that support focus, digestion, and warm-weather comfort.",
    keyPoints: [
      "Spiced buttermilk (chaas), lemon-mint water, clear lentil soup, and fresh fruits all contribute fluids.",
      "Keep a water bottle beside your desk or nursing spot so sipping becomes effortless.",
    ],
  },
  {
    id: "label-basics",
    title: "Reading Food Labels Without Overwhelm",
    category: "Smart Choices",
    readTime: "3 min read",
    summary:
      "Three quick spots to glance at on packaged foods instead of worrying about marketing buzzwords.",
    keyPoints: [
      "Check serving size first so numbers make sense for the portion you actually eat.",
      "Compare protein and dietary fiber alongside added sugars and sodium.",
      "Remember WellHer's starter database shows approximate estimates for home-cooked dishes.",
    ],
  },
];
