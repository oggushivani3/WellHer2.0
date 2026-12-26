"use client";

import { useState } from "react";
import {
  ArrowLeftRight,
  BookmarkPlus,
  ChefHat,
  Info,
  RefreshCw,
  Trash2,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import type { CuisineTag, NutritionProfileDTO } from "@/types/nutrition";
import {
  BUDGET_GUIDANCE,
  PANTRY_STAPLES,
  SMART_SUBSTITUTIONS,
  generateTemplateMealPlan,
  suggestPantryMeals,
  type BudgetTier,
  type GeneratedMealDay,
  type MealPlanSummaryDTO,
} from "@/lib/nutritech/meal-planner";

interface MealPlannerClientProps {
  profile: NutritionProfileDTO;
  initialPlans: MealPlanSummaryDTO[];
  isPreview?: boolean;
}

export function MealPlannerClient({
  profile,
  initialPlans,
  isPreview = false,
}: MealPlannerClientProps) {
  const [activeTab, setActiveTab] = useState<"generator" | "budget" | "pantry">(
    "generator"
  );
  const [planType, setPlanType] = useState<"daily" | "weekly">("daily");
  const [budgetTier, setBudgetTier] = useState<BudgetTier>("low");
  const [cuisine, setCuisine] = useState<CuisineTag>(profile.cuisinePreference);
  const [seedOffset, setSeedOffset] = useState(0);

  const initialDraft = generateTemplateMealPlan({
    planType: "daily",
    lifeStage: profile.lifeStage,
    budgetTier: "low",
    cuisinePreference: profile.cuisinePreference,
    dietaryPreferences: profile.dietaryPreferences,
    allergies: profile.allergies,
    dislikes: profile.dislikes,
    seedOffset: 0,
  });

  const [draftTitle, setDraftTitle] = useState(initialDraft.title);
  const [draftNotes, setDraftNotes] = useState(initialDraft.notes);
  const [draftDays, setDraftDays] = useState<GeneratedMealDay[]>(initialDraft.days);

  const [savedPlans, setSavedPlans] = useState<MealPlanSummaryDTO[]>(initialPlans);
  const [selectedPantry, setSelectedPantry] = useState<string[]>([
    "Dal / Lentils",
    "Rice",
    "Leafy greens",
  ]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = (nextOffset = seedOffset + 1, nextType = planType, nextBudget = budgetTier, nextCuisine = cuisine) => {
    setSeedOffset(nextOffset);
    const next = generateTemplateMealPlan({
      planType: nextType,
      lifeStage: profile.lifeStage,
      budgetTier: nextBudget,
      cuisinePreference: nextCuisine,
      dietaryPreferences: profile.dietaryPreferences,
      allergies: profile.allergies,
      dislikes: profile.dislikes,
      seedOffset: nextOffset,
    });
    setDraftTitle(next.title);
    setDraftNotes(next.notes);
    setDraftDays(next.days);
    setMessage(null);
    setError(null);
  };

  const handleSavePlan = async () => {
    if (isPreview) {
      setError("Log in to save meal plans to your MongoDB account.");
      return;
    }
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const response = await fetch("/api/nutritech/meal-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: draftTitle.trim() || `${profile.lifeStage} Meal Plan`,
          planType,
          lifeStage: profile.lifeStage,
          budgetTier,
          dietaryTags: profile.dietaryPreferences,
          notes: draftNotes.trim(),
          days: draftDays,
          source: "template",
        }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setError(json.message ?? "Could not save meal plan.");
        return;
      }
      setSavedPlans((prev) => [json.data.plan, ...prev]);
      setMessage("Meal plan saved to your account!");
    } catch {
      setError("Network error while saving meal plan.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePlan = async (id: string) => {
    setError(null);
    try {
      const response = await fetch(`/api/nutritech/meal-plans/${id}`, {
        method: "DELETE",
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setError(json.message ?? "Could not delete meal plan.");
        return;
      }
      setSavedPlans((prev) => prev.filter((p) => p.id !== id));
      setMessage("Saved plan removed.");
    } catch {
      setError("Network error while deleting meal plan.");
    }
  };

  const pantryIdeas = suggestPantryMeals(selectedPantry);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-[2rem] border border-sage-border/80 bg-gradient-to-br from-sage-soft/75 via-surface to-cream p-6 sm:p-8 shadow-soft space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-sage-border px-3 py-1 text-xs font-semibold text-sage-dark">
          <UtensilsCrossed className="h-3.5 w-3.5" />
          Smart Meal Planner · {profile.lifeStage}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Plan realistic, flexible meals
        </h1>
        <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
          Builds daily or weekly templates respecting your life stage, dietary
          preferences, allergies, and dislikes—no market prices invented.
        </p>

        <div className="flex flex-wrap gap-2 pt-2">
          {(
            [
              ["generator", "Plan Generator", UtensilsCrossed],
              ["budget", "Budget & Swaps", Wallet],
              ["pantry", "Pantry Matcher", ChefHat],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 min-h-[42px] rounded-full border px-4 text-sm font-semibold cursor-pointer ${
                activeTab === id
                  ? "bg-sage text-white border-sage"
                  : "bg-surface text-ink-muted border-line-strong hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {message && (
        <p className="rounded-2xl border border-sage-border bg-sage-soft px-4 py-3 text-sm font-medium text-sage-dark">
          {message}
        </p>
      )}
      {error && (
        <p className="rounded-2xl border border-berry-border bg-berry-soft px-4 py-3 text-sm font-medium text-berry-dark">
          {error}
        </p>
      )}

      {activeTab === "generator" && (
        <div className="space-y-6">
          {/* Controls */}
          <section className="rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="space-y-1.5 text-xs font-semibold text-ink">
                Plan length
                <select
                  value={planType}
                  onChange={(e) => {
                    const next = e.target.value as "daily" | "weekly";
                    setPlanType(next);
                    handleGenerate(seedOffset, next, budgetTier, cuisine);
                  }}
                  className="w-full min-h-[44px] rounded-2xl border border-line-strong bg-cream/50 px-3 text-base sm:text-sm font-normal"
                >
                  <option value="daily">Daily sample (1 day)</option>
                  <option value="weekly">Weekly sample (7 days)</option>
                </select>
              </label>

              <label className="space-y-1.5 text-xs font-semibold text-ink">
                Budget tier
                <select
                  value={budgetTier}
                  onChange={(e) => {
                    const next = e.target.value as BudgetTier;
                    setBudgetTier(next);
                    handleGenerate(seedOffset, planType, next, cuisine);
                  }}
                  className="w-full min-h-[44px] rounded-2xl border border-line-strong bg-cream/50 px-3 text-base sm:text-sm font-normal"
                >
                  <option value="low">Low / Budget-friendly staples</option>
                  <option value="moderate">Moderate everyday mix</option>
                  <option value="flexible">Flexible variety</option>
                </select>
              </label>

              <label className="space-y-1.5 text-xs font-semibold text-ink">
                Cuisine style
                <select
                  value={cuisine}
                  onChange={(e) => {
                    const next = e.target.value as CuisineTag;
                    setCuisine(next);
                    handleGenerate(seedOffset, planType, budgetTier, next);
                  }}
                  className="w-full min-h-[44px] rounded-2xl border border-line-strong bg-cream/50 px-3 text-base sm:text-sm font-normal"
                >
                  <option value="Both">Indian &amp; International</option>
                  <option value="Indian">Indian</option>
                  <option value="International">International</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1.5 text-xs font-semibold text-ink">
                Plan title
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="w-full min-h-[44px] rounded-2xl border border-line-strong bg-surface px-3.5 text-base sm:text-sm font-normal"
                />
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-ink">
                Personal note
                <input
                  type="text"
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  className="w-full min-h-[44px] rounded-2xl border border-line-strong bg-surface px-3.5 text-base sm:text-sm font-normal"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => handleGenerate()}
                className="inline-flex items-center gap-2 min-h-[44px] rounded-full border border-sage-border bg-sage-soft px-5 text-sm font-semibold text-sage-dark hover:bg-sage hover:text-white transition-colors cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                Regenerate ideas
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSavePlan()}
                className="inline-flex items-center gap-2 min-h-[44px] rounded-full bg-sage px-6 text-sm font-semibold text-white hover:bg-sage-dark transition-colors disabled:opacity-60 cursor-pointer"
              >
                <BookmarkPlus className="h-4 w-4" />
                {saving ? "Saving..." : "Save plan to account"}
              </button>
            </div>
          </section>

          {/* Draft Days */}
          <div className="space-y-4">
            {draftDays.map((day) => (
              <section
                key={day.dayLabel}
                className="rounded-3xl border border-line bg-surface p-5 sm:p-6 shadow-card space-y-4"
              >
                <h2 className="font-display text-xl font-semibold text-ink">
                  {day.dayLabel}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {day.meals.map((meal) => (
                    <div
                      key={`${day.dayLabel}-${meal.mealType}`}
                      className="rounded-2xl border border-line bg-cream/60 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-sage-dark">
                          {meal.mealType}
                        </span>
                        {meal.estimatedCalories !== null && (
                          <span className="text-xs font-medium text-ink-soft">
                            ~{meal.estimatedCalories} kcal est.
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-ink">
                        {meal.title}
                      </p>
                      <p className="text-xs text-ink-muted leading-relaxed">
                        {meal.description}
                      </p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {meal.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-surface border border-line px-2 py-0.5 text-[10px] font-medium text-ink-muted"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* Saved Plans */}
          <section className="rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card space-y-4">
            <h2 className="font-display text-xl font-semibold text-ink">
              Your saved meal plans ({savedPlans.length})
            </h2>
            {savedPlans.length === 0 ? (
              <p className="text-sm text-ink-muted">
                No saved plans yet. Click &ldquo;Save plan to account&rdquo; above
                to keep a plan in MongoDB.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {savedPlans.map((plan) => (
                  <li
                    key={plan.id}
                    className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-semibold text-ink">
                        {plan.title}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {plan.planType === "weekly" ? "7 days" : "1 day"} ·{" "}
                        {plan.lifeStage} · {plan.budgetTier} tier
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setDraftTitle(plan.title);
                          setDraftNotes(plan.notes);
                          setDraftDays(plan.days);
                          setPlanType(plan.planType);
                          setBudgetTier(plan.budgetTier);
                        }}
                        className="min-h-[38px] rounded-full border border-sage-border bg-sage-soft px-3.5 text-xs font-semibold text-sage-dark cursor-pointer"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeletePlan(plan.id)}
                        aria-label={`Delete ${plan.title}`}
                        className="h-9 w-9 rounded-full border border-line hover:bg-berry-soft flex items-center justify-center text-berry-dark cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {activeTab === "budget" && (
        <div className="space-y-6">
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(["low", "moderate", "flexible"] as BudgetTier[]).map((tier) => {
              const info = BUDGET_GUIDANCE[tier];
              return (
                <div
                  key={tier}
                  className="rounded-3xl border border-line bg-surface p-5 shadow-card space-y-3"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-sage-dark">
                    {tier} tier
                  </p>
                  <h2 className="font-display text-lg font-semibold text-ink">
                    {info.label}
                  </h2>
                  <ul className="space-y-2 text-xs text-ink-muted leading-relaxed">
                    {info.principles.map((p) => (
                      <li key={p}>• {p}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>

          <p className="flex items-start gap-2 rounded-2xl border border-line bg-surface/80 px-4 py-3 text-xs text-ink-muted">
            <Info className="h-4 w-4 text-berry shrink-0 mt-0.5" />
            <span>
              WellHer focuses on affordable ingredient principles and never
              invents current local market prices.
            </span>
          </p>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-semibold text-ink flex items-center gap-2">
              <ArrowLeftRight className="h-5 w-5 text-berry" />
              Smart ingredient substitutions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SMART_SUBSTITUTIONS.map((sub) => (
                <div
                  key={sub.ingredient}
                  className="rounded-3xl border border-line bg-surface p-5 shadow-card space-y-2"
                >
                  <p className="font-semibold text-ink">{sub.ingredient}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {sub.alternatives.map((alt) => (
                      <span
                        key={alt}
                        className="rounded-full bg-sage-soft border border-sage-border px-2.5 py-1 text-xs font-medium text-sage-dark"
                      >
                        {alt}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-ink-muted">{sub.note}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === "pantry" && (
        <section className="rounded-[2rem] border border-line bg-surface p-6 sm:p-8 shadow-card space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold text-ink">
              What&apos;s in your kitchen today?
            </h2>
            <p className="text-sm text-ink-muted">
              Select the staples you already have to get quick meal ideas with
              less food waste.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {PANTRY_STAPLES.map((staple) => {
              const active = selectedPantry.includes(staple);
              return (
                <button
                  key={staple}
                  type="button"
                  onClick={() =>
                    setSelectedPantry((prev) =>
                      prev.includes(staple)
                        ? prev.filter((item) => item !== staple)
                        : [...prev, staple]
                    )
                  }
                  className={`min-h-[40px] rounded-full border px-4 text-xs sm:text-sm font-medium cursor-pointer ${
                    active
                      ? "bg-berry text-white border-berry"
                      : "bg-cream text-ink border-line-strong"
                  }`}
                >
                  {staple}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-line space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-sage-dark">
              Suggested meal ideas ({pantryIdeas.length})
            </p>
            {pantryIdeas.length === 0 ? (
              <p className="text-sm text-ink-muted">
                Pick 2 or more ingredients above to see simple meal pairings.
              </p>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pantryIdeas.map((idea) => (
                  <li
                    key={idea}
                    className="rounded-2xl border border-sage-border bg-sage-soft/45 p-4 text-sm font-medium text-ink"
                  >
                    {idea}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
