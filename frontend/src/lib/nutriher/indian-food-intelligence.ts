/**
 * Feature 2: Indian Food Intelligence
 * Regional Indian everyday foods, traditional portion units, and practical alternatives.
 * All nutrient numbers are approximate educational estimates (IFCT-style), not lab-verified labels.
 */

export type IndianRegion = "South India" | "North India" | "West India" | "East India" | "Pan-India";

export interface RegionalFoodInsight {
  name: string;
  region: IndianRegion;
  image: string;
  imageAlt: string;
  localPortion: string;
  approxGrams: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  ironNote: string;
  smartAlternative: string;
  sourceNote: string;
}

const SOURCE = "Approximate educational estimate (IFCT-style reference — verify homemade/packaged labels)";

export const INDIAN_FOOD_INTELLIGENCE: RegionalFoodInsight[] = [
  {
    name: "Steamed Idli & Sambar",
    region: "South India",
    image: "/images/indian-food-idli.jpg",
    imageAlt: "Steamed white idlis served with warm sambar and coconut chutney",
    localPortion: "2 medium idlis + 1 katori sambar",
    approxGrams: 280,
    calories: 245,
    proteinG: 9.2,
    carbsG: 43,
    fatG: 3.4,
    fiberG: 5.6,
    ironNote: "Pairing fermented batter with dal sambar supports iron absorption.",
    smartAlternative: "Swap half the rice batter with ragi (finger millet) for extra calcium.",
    sourceNote: SOURCE,
  },
  {
    name: "Pesarattu (Green Moong Dosa)",
    region: "South India",
    image: "/images/indian-food-pesarattu.jpg",
    imageAlt: "Crispy green moong dal pesarattu dosa with ginger chutney",
    localPortion: "1 large pesarattu + ginger chutney",
    approxGrams: 130,
    calories: 195,
    proteinG: 10.5,
    carbsG: 26,
    fatG: 4.8,
    fiberG: 6.0,
    ironNote: "Whole green moong boosts plant protein, folate, and dietary fiber.",
    smartAlternative: "Try moong dal chilla with spinach if green moong isn't soaked.",
    sourceNote: SOURCE,
  },
  {
    name: "Ragi Mudde / Finger Millet Ball",
    region: "South India",
    image: "/images/indian-food-ragi-mudde.jpg",
    imageAlt: "Smooth finger millet ragi mudde served with greens sambar",
    localPortion: "1 medium ball + 1 katori greens sambar",
    approxGrams: 260,
    calories: 265,
    proteinG: 7.4,
    carbsG: 49,
    fatG: 3.1,
    fiberG: 6.8,
    ironNote: "Naturally rich in calcium and steady complex carbohydrates.",
    smartAlternative: "Use ragi dosa or ragi malt porridge for a softer texture.",
    sourceNote: SOURCE,
  },
  {
    name: "Palak Dal & Whole-Wheat Roti",
    region: "North India",
    image: "/images/indian-food-palak-dal-editorial.jpg",
    imageAlt: "Spinach yellow palak dal served with whole-wheat phulka rotis",
    localPortion: "1 katori palak dal + 2 phulkas + lemon",
    approxGrams: 270,
    calories: 363,
    proteinG: 15.6,
    carbsG: 61,
    fatG: 5.9,
    fiberG: 12.2,
    ironNote: "A squeeze of fresh lemon adds Vitamin C to help plant-iron uptake.",
    smartAlternative: "Rotate spinach with methi (fenugreek) or bathua greens seasonally.",
    sourceNote: SOURCE,
  },
  {
    name: "Rajma Masala & Steamed Rice",
    region: "North India",
    image: "/images/indian-food-rajma.jpg",
    imageAlt: "Red kidney bean rajma masala served with steamed rice",
    localPortion: "1 katori rajma + 1 katori rice",
    approxGrams: 340,
    calories: 410,
    proteinG: 14.2,
    carbsG: 72,
    fatG: 6.4,
    fiberG: 8.6,
    ironNote: "Beans + rice together deliver a complete everyday amino acid profile.",
    smartAlternative: "Try kala chana (black chickpeas) or lobia for budget variety.",
    sourceNote: SOURCE,
  },
  {
    name: "Kanda Poha with Peanuts & Lemon",
    region: "West India",
    image: "/images/indian-food-poha-editorial.jpg",
    imageAlt: "Yellow flattened rice kanda poha garnished with peanuts and coriander",
    localPortion: "1 medium bowl",
    approxGrams: 180,
    calories: 235,
    proteinG: 5.8,
    carbsG: 36,
    fatG: 7.4,
    fiberG: 3.5,
    ironNote: "Flattened rice is traditionally valued for iron; lemon improves absorption.",
    smartAlternative: "Swap peanuts for roasted chana or pumpkin seeds if nut-allergic.",
    sourceNote: SOURCE,
  },
  {
    name: "Jowar Bhakri & Pitla (Besan Curry)",
    region: "West India",
    image: "/images/indian-food-jowar-bhakri.jpg",
    imageAlt: "Rustic jowar bhakri flatbread served with yellow pitla curry",
    localPortion: "1 bhakri + 1 katori pitla",
    approxGrams: 230,
    calories: 315,
    proteinG: 12.0,
    carbsG: 48,
    fatG: 7.8,
    fiberG: 7.2,
    ironNote: "Naturally gluten-free millet pairing with chickpea flour protein.",
    smartAlternative: "Pair with bajra roti in cooler months or moong chilla.",
    sourceNote: SOURCE,
  },
  {
    name: "Sattu Sharbat / Chana Flour Drink",
    region: "East India",
    image: "/images/indian-food-sattu.jpg",
    imageAlt: "Chilled golden sattu sharbat drink with mint and lemon",
    localPortion: "1 tall glass (3 tbsp roasted sattu)",
    approxGrams: 280,
    calories: 165,
    proteinG: 9.8,
    carbsG: 24,
    fatG: 2.8,
    fiberG: 5.0,
    ironNote: "Cooling, high-fiber traditional plant-protein drink.",
    smartAlternative: "Use roasted chana blended with lemon water & roasted cumin.",
    sourceNote: SOURCE,
  },
  {
    name: "Cholar Dal / Masoor Dal & Veg Ghonto",
    region: "East India",
    image: "/images/indian-food-cholar-dal.jpg",
    imageAlt: "Golden cholar dal served with mixed vegetable ghonto",
    localPortion: "1 katori dal + 1 katori mixed veggies",
    approxGrams: 290,
    calories: 255,
    proteinG: 10.6,
    carbsG: 38,
    fatG: 6.1,
    fiberG: 7.9,
    ironNote: "Red lentils cook quickly and provide gentle everyday iron and folate.",
    smartAlternative: "Add pumpkin or cabbage for seasonal low-cost fiber.",
    sourceNote: SOURCE,
  },
  {
    name: "Moong Dal Khichdi & Plain Curd",
    region: "Pan-India",
    image: "/images/indian-food-khichdi.jpg",
    imageAlt: "Golden moong dal khichdi served with cool white curd",
    localPortion: "1 bowl khichdi + ½ katori dahi",
    approxGrams: 295,
    calories: 292,
    proteinG: 10.8,
    carbsG: 44.5,
    fatG: 7.7,
    fiberG: 4.8,
    ironNote: "Soothing, gut-friendly meal especially helpful during tired or postpartum days.",
    smartAlternative: "Swap half the white rice with oats or broken wheat (dalia).",
    sourceNote: SOURCE,
  },
];

export const INDIAN_PORTION_GUIDE = [
  { unit: "1 katori (standard bowl)", approx: "150–190 g cooked dal, sabzi, rice, or curd" },
  { unit: "1 medium phulka / roti", approx: "35–45 g cooked whole-wheat flatbread" },
  { unit: "1 medium idli", approx: "45–55 g steamed fermented rice-lentil cake" },
  { unit: "1 handful (roasted chana / nuts)", approx: "25–30 g dry snack portion" },
  { unit: "1 glass (milk / chaas / water)", approx: "240–250 ml" },
];
