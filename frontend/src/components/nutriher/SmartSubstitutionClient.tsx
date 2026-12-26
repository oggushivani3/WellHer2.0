"use client";

import { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { DETAILED_SUBSTITUTIONS } from "@/lib/nutriher/smart-substitution";

const CATEGORIES = ["All", "Protein", "Grain", "Dairy", "Greens", "Fats & Nuts"] as const;
const BUDGETS = ["All", "low", "moderate"] as const;

export function SmartSubstitutionClient() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [budget, setBudget] = useState<(typeof BUDGETS)[number]>("All");

  const filtered = DETAILED_SUBSTITUTIONS.filter(
    (item) => category === "All" || item.category === category
  );

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-sage-border/80 bg-gradient-to-br from-sage-soft/75 via-surface to-cream p-6 sm:p-8 shadow-soft space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-sage-border px-3 py-1 text-xs font-semibold text-sage-dark">
          <ArrowLeftRight className="h-3.5 w-3.5" />
          Feature 9 · Smart Food Substitution
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Swap ingredients with confidence
        </h1>
        <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
          Practical alternatives filtered by category and budget tier—honoring
          dietary preferences without sacrificing everyday nutrition.
        </p>
      </section>

      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`min-h-[38px] rounded-full border px-3.5 text-xs font-semibold cursor-pointer ${
                category === c
                  ? "bg-sage text-white border-sage"
                  : "bg-surface text-ink-muted border-line"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5">
          {BUDGETS.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBudget(b)}
              className={`min-h-[38px] rounded-full border px-3.5 text-xs font-semibold capitalize cursor-pointer ${
                budget === b
                  ? "bg-berry text-white border-berry"
                  : "bg-surface text-ink-muted border-line"
              }`}
            >
              {b === "All" ? "Any budget" : `${b} tier`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => {
          const swaps = item.swaps.filter(
            (s) => budget === "All" || s.budget === budget
          );
          if (swaps.length === 0) return null;
          return (
            <article
              key={item.original}
              className="rounded-3xl border border-line bg-surface p-5 sm:p-6 shadow-card space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-semibold text-ink">
                  {item.original}
                </h2>
                <span className="rounded-full bg-cream-soft border border-line px-2.5 py-0.5 text-[11px] font-medium text-ink-soft">
                  {item.category}
                </span>
              </div>
              <ul className="space-y-2.5">
                {swaps.map((s) => (
                  <li
                    key={s.name}
                    className="rounded-2xl border border-sage-border/70 bg-sage-soft/40 p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-ink">{s.name}</span>
                      <span className="rounded-full bg-surface border border-line px-2 py-0.5 text-[10px] font-semibold capitalize text-ink-muted">
                        {s.budget} tier
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted">{s.nutritionBenefit}</p>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {s.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-full bg-surface px-2 py-0.5 text-[10px] text-sage-dark border border-sage-border/60"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </div>
  );
}
