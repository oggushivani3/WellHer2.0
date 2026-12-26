"use client";

import { useState } from "react";
import { BookOpen, CheckCircle2, HelpCircle } from "lucide-react";
import {
  KNOWLEDGE_ARTICLES,
  MYTH_FACT_CARDS,
} from "@/lib/nutriher/knowledge-hub";

export function KnowledgeHubClient() {
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-lavender-border bg-gradient-to-br from-lavender-soft/80 via-surface to-berry-soft/45 p-6 sm:p-8 shadow-soft space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-lavender-border px-3 py-1 text-xs font-semibold text-lavender-dark">
          <BookOpen className="h-3.5 w-3.5" />
          Feature 12 · Nutrition Knowledge Hub
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Calm, evidence-informed nutrition basics
        </h1>
        <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
          Tap any Myth card below to reveal the fact—educational guidance only,
          never replacing personal medical advice.
        </p>
      </section>

      {/* Myth vs Fact */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-ink">
          Interactive Myth vs. Fact
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MYTH_FACT_CARDS.map((card) => {
            const revealed = revealedIds.includes(card.id);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => toggleReveal(card.id)}
                className={`text-left rounded-3xl border p-5 sm:p-6 shadow-card transition-all cursor-pointer space-y-3 ${
                  revealed
                    ? "bg-sage-soft/55 border-sage"
                    : "bg-surface border-line hover:border-lavender"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-cream-soft border border-line px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
                    {card.category}
                  </span>
                  {revealed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-sage-dark">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Fact revealed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-lavender-dark">
                      <HelpCircle className="h-3.5 w-3.5" /> Tap to reveal fact
                    </span>
                  )}
                </div>

                <p className="text-sm font-semibold text-ink leading-relaxed">
                  Myth: &ldquo;{card.myth}&rdquo;
                </p>

                {revealed && (
                  <div className="pt-2 border-t border-sage-border/70 space-y-1.5 text-xs sm:text-sm text-ink">
                    <p>
                      <strong className="text-sage-dark">Fact:</strong> {card.fact}
                    </p>
                    <p className="text-xs text-ink-muted">
                      <strong>Takeaway:</strong> {card.takeaway}
                    </p>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Articles */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-ink">
          Quick reads for women&apos;s wellness
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {KNOWLEDGE_ARTICLES.map((article) => (
            <article
              key={article.id}
              className="rounded-3xl border border-line bg-surface p-6 shadow-card space-y-3"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold text-berry-dark">
                <span>{article.category}</span>
                <span className="text-ink-soft">{article.readTime}</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-ink">
                {article.title}
              </h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                {article.summary}
              </p>
              <ul className="space-y-1.5 text-xs sm:text-sm text-ink pt-1">
                {article.keyPoints.map((pt) => (
                  <li key={pt}>• {pt}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
