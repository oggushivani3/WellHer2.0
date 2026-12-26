"use client";

import Image from "next/image";
import { useState } from "react";
import { Search, Utensils } from "lucide-react";
import {
  INDIAN_FOOD_INTELLIGENCE,
  INDIAN_PORTION_GUIDE,
  type IndianRegion,
} from "@/lib/nutriher/indian-food-intelligence";

const REGIONS: ("All" | IndianRegion)[] = [
  "All",
  "South India",
  "North India",
  "West India",
  "East India",
  "Pan-India",
];

export function IndianFoodClient() {
  const [region, setRegion] = useState<"All" | IndianRegion>("All");
  const [query, setQuery] = useState("");

  const filtered = INDIAN_FOOD_INTELLIGENCE.filter((food) => {
    const matchRegion = region === "All" || food.region === region;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      food.name.toLowerCase().includes(q) ||
      food.region.toLowerCase().includes(q) ||
      food.smartAlternative.toLowerCase().includes(q);
    return matchRegion && matchQuery;
  });

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-sage-border/80 bg-gradient-to-br from-sage-soft/70 via-surface to-cream p-6 sm:p-8 shadow-soft space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-sage-border px-3 py-1 text-xs font-semibold text-sage-dark">
          <Utensils className="h-3.5 w-3.5" />
          Feature 2 · Indian Food Intelligence
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Regional Indian foods &amp; everyday portions
        </h1>
        <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
          Explore approximate IFCT-style nutrition estimates using familiar
          household portions (katori, phulka, idli, glass) along with simple
          smart swaps.
        </p>
      </section>

      {/* Search & Region Filter */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-ink-soft absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search idli, pesarattu, ragi, rajma, sattu..."
            className="w-full min-h-[44px] rounded-full border border-line-strong bg-surface pl-10 pr-4 text-base sm:text-sm focus:outline-none focus:border-sage"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {REGIONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegion(r)}
              className={`min-h-[40px] px-3.5 rounded-full text-xs font-semibold border whitespace-nowrap cursor-pointer ${
                region === r
                  ? "bg-sage text-white border-sage"
                  : "bg-surface text-ink-muted border-line"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Food Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((food) => (
          <article
            key={food.name}
            className="rounded-3xl border border-[#f9d8e9] bg-gradient-to-br from-white via-[#fff9f5] to-[#d1fae5]/25 p-5 sm:p-6 shadow-card bloom-card-3d space-y-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <div className="bloom-emblem relative h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-2xl overflow-hidden border-2 border-white shadow-card bg-[#fff9f5] shrink-0">
                  <Image
                    src={food.image}
                    alt={food.imageAlt}
                    fill
                    sizes="72px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#a84077]">
                    {food.region}
                  </p>
                  <h2 className="font-display text-lg sm:text-xl font-semibold text-[#56345f] leading-snug">
                    {food.name}
                  </h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    {food.localPortion} (~{food.approxGrams} g)
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[#d1fae5] border border-[#a7f3d0] px-3 py-1 text-xs font-bold text-[#347d69] shrink-0">
                ~{food.calories} kcal
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                ["Protein", `${food.proteinG}g`],
                ["Carbs", `${food.carbsG}g`],
                ["Fat", `${food.fatG}g`],
                ["Fiber", `${food.fiberG}g`],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="rounded-2xl bg-cream border border-line py-2 px-1"
                >
                  <p className="text-[10px] text-ink-soft">{label}</p>
                  <p className="text-xs font-semibold text-ink">{val}</p>
                </div>
              ))}
            </div>

            <p className="text-xs text-ink-muted leading-relaxed">
              <strong className="text-ink">Tip:</strong> {food.ironNote}
            </p>
            <p className="text-xs text-sage-dark bg-sage-soft/50 border border-sage-border/70 rounded-2xl px-3 py-2">
              <strong>Alternative:</strong> {food.smartAlternative}
            </p>
          </article>
        ))}
      </div>

      {/* Household Portion Guide */}
      <section className="rounded-[2rem] border border-line bg-surface p-6 shadow-card space-y-3">
        <h2 className="font-display text-xl font-semibold text-ink">
          Everyday household portion guide
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {INDIAN_PORTION_GUIDE.map((item) => (
            <div
              key={item.unit}
              className="rounded-2xl border border-line bg-cream/60 p-3.5"
            >
              <p className="text-sm font-semibold text-ink">{item.unit}</p>
              <p className="text-xs text-ink-muted mt-0.5">{item.approx}</p>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-ink-soft">
          Values shown are approximate educational references—always verify
          recipes and packaged labels for exact nutrition counts.
        </p>
      </section>
    </div>
  );
}
