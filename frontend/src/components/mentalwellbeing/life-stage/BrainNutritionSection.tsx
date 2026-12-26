"use client";

import { useMemo, useState } from "react";
import { Leaf, ShieldAlert, Utensils } from "lucide-react";
import {
  NUTRITION_CATEGORY_LABELS,
  type BrainFoodItem,
  type NutritionCategory,
} from "@/lib/mentalwellbeing/lifeStageData";

interface BrainNutritionSectionProps {
  stageTitle: string;
  foods: readonly BrainFoodItem[];
  medicalGuidanceNote?: string;
}

export function BrainNutritionSection({
  stageTitle,
  foods,
  medicalGuidanceNote,
}: BrainNutritionSectionProps) {
  const [category, setCategory] = useState<"all" | NutritionCategory>("all");

  const filtered = useMemo(() => {
    if (category === "all") return foods;
    return foods.filter((food) => food.category === category);
  }, [foods, category]);

  return (
    <section
      id="brain-nutrition"
      aria-labelledby="brain-nutrition-heading"
      className="rounded-[2rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-7 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#9A68B0] flex items-center gap-1.5">
            <Utensils className="h-3.5 w-3.5" aria-hidden="true" />
            Brain-Supportive Nutrition &middot; {stageTitle}
          </p>
          <h2
            id="brain-nutrition-heading"
            className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2245]"
          >
            Everyday Foods That Support Normal Brain Function
          </h2>
          <p className="text-xs text-[#6E5673] max-w-2xl leading-relaxed">
            Educational nutrition overview only—no single food instantly boosts
            intelligence or replaces balanced, individualized care.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-1.5">
          {NUTRITION_CATEGORY_LABELS.map((item) => {
            const active = category === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setCategory(item.value)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "border-[#9E6BB8] bg-[#9E6BB8] text-white"
                    : "border-[#E9D4E2] bg-[#FFFAFC] text-[#64426D] hover:bg-[#FCEFF5]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {medicalGuidanceNote && (
        <div
          role="note"
          className="rounded-2xl border border-[#EFCCD9] bg-[#FFF8FB] px-4 py-3 text-xs text-[#6F3F57] flex items-start gap-2.5"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-[#AE4D72]" />
          <p className="leading-relaxed">{medicalGuidanceNote}</p>
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#E5CFE0] bg-[#FFFAFC] p-6 text-center text-xs text-[#745B7A]">
          No foods listed under this filter for {stageTitle}. Select{" "}
          <strong>All Nutrients</strong> to view all options.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((food) => (
            <article
              key={food.name}
              className="rounded-3xl border border-[#F0DCE6] bg-[#FFFAFC] p-5 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-12 w-12 shrink-0 rounded-2xl bg-gradient-to-br from-[#FCE8F2] to-[#F2E7FA] border border-[#ECCEE0] flex items-center justify-center text-2xl"
                  >
                    {food.emoji}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#3E2245]">
                      {food.name}
                    </h3>
                    <p className="text-[11px] font-semibold text-[#8A549E]">
                      {food.importantNutrient}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold shrink-0 ${
                    food.dietaryType === "vegetarian"
                      ? "border-[#C5E0CE] bg-[#EFF8F2] text-[#2F6444]"
                      : "border-[#F0D2DF] bg-[#FDF1F6] text-[#8E3558]"
                  }`}
                >
                  {food.dietaryType === "vegetarian" && (
                    <Leaf className="h-2.5 w-2.5" aria-hidden="true" />
                  )}
                  {food.dietaryType === "vegetarian"
                    ? "Vegetarian"
                    : "Non-Veg"}
                </span>
              </div>

              <p className="text-xs text-[#5E4564] leading-relaxed">
                {food.howItSupports}
              </p>

              <div className="mt-auto rounded-2xl border border-[#EFE0EA] bg-white px-3.5 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8B6D90]">
                  Simple Food Ideas
                </p>
                <p className="mt-0.5 text-xs text-[#4B2A52]">
                  {food.simpleIdeas}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
