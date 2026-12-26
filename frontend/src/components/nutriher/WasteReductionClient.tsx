"use client";

import { useState } from "react";
import { Clock, Loader2, Recycle } from "lucide-react";
import type { WasteReductionResult } from "@/lib/nutriher/food-waste-reduction";

interface WasteReductionClientProps {
  isPreview?: boolean;
  grokConfigured: boolean;
}

export function WasteReductionClient({
  isPreview = false,
  grokConfigured,
}: WasteReductionClientProps) {
  const [expiringInput, setExpiringInput] = useState("spinach, ripe banana");
  const [onHandInput, setOnHandInput] = useState("oats, dal, leftover rice");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WasteReductionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isPreview) {
      setError("Log in to run the zero-waste recipe generator API.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/nutriher/waste-reduction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expiringSoon: expiringInput.split(",").map((s) => s.trim()).filter(Boolean),
          ingredients: onHandInput.split(",").map((s) => s.trim()).filter(Boolean),
        }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setError(json.message ?? "Could not generate ideas.");
        return;
      }
      setResult(json.data);
    } catch {
      setError("Network error while generating recipes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-sage-border/80 bg-gradient-to-br from-sage-soft/80 via-surface to-cream p-6 sm:p-8 shadow-soft space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-sage-border px-3 py-1 text-xs font-semibold text-sage-dark">
          <Recycle className="h-3.5 w-3.5" />
          Feature 11 · Food Waste Reduction AI
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Turn expiring staples into cozy meals
        </h1>
        <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
          List items nearing expiry and staples already in your kitchen.{" "}
          {grokConfigured
            ? "Uses live Grok AI with food-safety reminders."
            : "Uses built-in zero-waste matcher until XAI_API_KEY is added."}
        </p>
      </section>

      <form
        onSubmit={handleGenerate}
        className="rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card space-y-4"
      >
        <label className="block space-y-1.5 text-xs font-semibold text-ink">
          Ingredients nearing expiry (comma separated)
          <input
            type="text"
            value={expiringInput}
            onChange={(e) => setExpiringInput(e.target.value)}
            placeholder="e.g., spinach, ripe banana, soft tomato"
            className="w-full min-h-[44px] rounded-2xl border border-line-strong bg-cream/40 px-4 text-base sm:text-sm font-normal"
          />
        </label>

        <label className="block space-y-1.5 text-xs font-semibold text-ink">
          Other ingredients already at home (comma separated)
          <input
            type="text"
            value={onHandInput}
            onChange={(e) => setOnHandInput(e.target.value)}
            placeholder="e.g., dal, oats, curd, leftover rice, roti"
            className="w-full min-h-[44px] rounded-2xl border border-line-strong bg-cream/40 px-4 text-base sm:text-sm font-normal"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 min-h-[46px] rounded-full bg-sage text-white px-7 text-sm font-semibold hover:bg-sage-dark disabled:opacity-60 cursor-pointer"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Recycle className="h-4 w-4" />}
          {loading ? "Generating..." : "Suggest zero-waste recipes"}
        </button>

        {error && (
          <p className="rounded-2xl border border-berry-border bg-berry-soft px-4 py-3 text-xs font-medium text-berry-dark">
            {error}
          </p>
        )}
      </form>

      {result && (
        <div className="space-y-4">
          <p className="text-xs text-ink-muted">{result.aiNote}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.recipes.map((r) => (
              <article
                key={r.title}
                className="rounded-3xl border border-line bg-surface p-5 sm:p-6 shadow-card space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-ink">
                    {r.title}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-sage-soft border border-sage-border px-2.5 py-0.5 text-[11px] font-semibold text-sage-dark shrink-0">
                    <Clock className="h-3 w-3" />
                    {r.timeMinutes}m
                  </span>
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">{r.steps}</p>
                <p className="text-xs text-berry-dark bg-berry-soft/60 border border-berry-border rounded-2xl px-3 py-2">
                  <strong>Storage tip:</strong> {r.storageTip}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
