"use client";

import { useState } from "react";
import { Baby, ShieldCheck } from "lucide-react";
import {
  MOTHERHOOD_PHASES,
  type MotherhoodPhaseId,
} from "@/lib/nutriher/motherhood-journey";

export function MotherhoodJourneyClient() {
  const [selectedId, setSelectedId] = useState<MotherhoodPhaseId>("trimester-1");
  const current =
    MOTHERHOOD_PHASES.find((p) => p.id === selectedId) ?? MOTHERHOOD_PHASES[0];

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-berry-border bg-gradient-to-br from-berry-soft/80 via-surface to-peach-soft/45 p-6 sm:p-8 shadow-soft space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-berry-border px-3 py-1 text-xs font-semibold text-berry-dark">
          <Baby className="h-3.5 w-3.5" />
          Feature 7 · Motherhood Nutrition Journey
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Support for pregnancy, postpartum &amp; breastfeeding
        </h1>
        <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
          Separate, gentle educational guides across all three trimesters,
          postpartum recovery, and breastfeeding.
        </p>
      </section>

      <div className="flex flex-wrap gap-2">
        {MOTHERHOOD_PHASES.map((phase) => (
          <button
            key={phase.id}
            type="button"
            onClick={() => setSelectedId(phase.id)}
            className={`min-h-[42px] rounded-full border px-4 text-xs sm:text-sm font-semibold cursor-pointer ${
              selectedId === phase.id
                ? "bg-berry text-white border-berry"
                : "bg-surface text-ink-muted border-line-strong hover:text-ink"
            }`}
          >
            {phase.title}
          </button>
        ))}
      </div>

      <section className="rounded-[2rem] border border-line bg-surface p-6 sm:p-8 shadow-card space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-berry-dark">
            {current.subtitle}
          </p>
          <h2 className="font-display text-2xl font-semibold text-ink mt-1">
            {current.title} nourishment guide
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {current.focusNutrients.map((n) => (
            <span
              key={n}
              className="rounded-full bg-lavender-soft border border-lavender-border px-3 py-1 text-xs font-semibold text-lavender-dark"
            >
              {n}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-sage-border bg-sage-soft/45 p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-sage-dark">
              Indian Meal Ideas
            </p>
            <ul className="space-y-1.5 text-sm text-ink">
              {current.indianMeals.map((m) => (
                <li key={m}>• {m}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-sky-border bg-sky-soft/45 p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-sky">
              International Meal Ideas
            </p>
            <ul className="space-y-1.5 text-sm text-ink">
              {current.internationalMeals.map((m) => (
                <li key={m}>• {m}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">
            Comfort &amp; everyday rhythm tips
          </p>
          <ul className="space-y-1.5 text-sm text-ink-muted">
            {current.comfortTips.map((t) => (
              <li key={t}>• {t}</li>
            ))}
          </ul>
        </div>

        <p className="flex items-start gap-2 rounded-2xl border border-peach-border bg-peach-soft/55 p-4 text-xs text-ink leading-relaxed">
          <ShieldCheck className="h-4 w-4 text-peach-dark shrink-0 mt-0.5" />
          <span>{current.safetyNote}</span>
        </p>
      </section>
    </div>
  );
}
