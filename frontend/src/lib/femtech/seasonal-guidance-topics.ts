export const SEASONAL_GUIDANCE_TOPICS = [
  {
    id: "cold-flu",
    label: "Colds and seasonal flu",
    focus: "general prevention and low-risk comfort measures for respiratory virus season",
  },
  {
    id: "seasonal-allergies",
    label: "Seasonal allergies",
    focus: "general ways to reduce common seasonal allergy triggers and support comfort",
  },
  {
    id: "heat-hydration",
    label: "Hot weather and hydration",
    focus: "heat safety, hydration habits, and signs that need prompt medical attention",
  },
  {
    id: "monsoon-health",
    label: "Monsoon health and hygiene",
    focus: "safe water, food hygiene, mosquito-bite prevention, and when to seek care",
  },
] as const;

export type SeasonalGuidanceTopicId =
  (typeof SEASONAL_GUIDANCE_TOPICS)[number]["id"];
