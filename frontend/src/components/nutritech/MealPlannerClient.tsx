"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  BookmarkPlus,
  Check,
  ChefHat,
  Info,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import type { CuisineTag, NutritionProfileDTO } from "@/types/nutrition";
import {
  BUDGET_GUIDANCE,
  generateTemplateMealPlan,
  type BudgetTier,
  type GeneratedMealDay,
  type GeneratedMealItem,
  type MealPlanSummaryDTO,
} from "@/lib/nutritech/meal-planner";
import {
  getLifeStagePortion,
  getMealImage,
} from "@/lib/nutritech/meal-visuals";
import { PantryMatcherSection } from "@/components/nutritech/PantryMatcherSection";
import { SmartSubstitutionsEmbedded } from "@/components/nutritech/SmartSubstitutionsEmbedded";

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
  const [draftSource, setDraftSource] =
    useState<MealPlanSummaryDTO["source"]>("template");

  const [savedPlans, setSavedPlans] = useState<MealPlanSummaryDTO[]>(initialPlans);
  const [saving, setSaving] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [loggingKey, setLoggingKey] = useState<string | null>(null);
  const [loggedKeys, setLoggedKeys] = useState<Record<string, boolean>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAddMealToDiary = async (
    cardKey: string,
    meal: GeneratedMealItem
  ) => {
    if (isPreview) {
      setError("Log in to add suggested meals straight to your Food Diary.");
      return;
    }

    const portion = getLifeStagePortion(
      meal.mealType,
      meal.title,
      profile.lifeStage
    );
    const estimatedCalories = Math.round(
      (meal.estimatedCalories ?? 250) * portion.scaleFactor
    );

    setLoggingKey(cardKey);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch("/api/nutritech/diary/quick-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mealType: meal.mealType,
          title: meal.title,
          servingLabel: portion.servingLabel,
          calories: estimatedCalories,
          notes: `Added from Meal Planner (${profile.lifeStage}: ${portion.portionText})`,
        }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setError(json.message ?? "Could not add meal to your Food Diary.");
        return;
      }
      setLoggedKeys((prev) => ({ ...prev, [cardKey]: true }));
      setMessage(
        `Added "${meal.title}" (${portion.portionText}) to your Food Diary for ${json.data.date}!`
      );
    } catch {
      setError("Network error while adding meal to your Food Diary.");
    } finally {
      setLoggingKey(null);
    }
  };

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
    setDraftSource("template");
    setMessage(null);
    setError(null);
  };

  const handleGenerateWithAi = async () => {
    if (isPreview) {
      setError("Log in to generate a personalized AI meal plan.");
      return;
    }

    setGeneratingAi(true);
    setMessage(null);
    setError(null);
    try {
      const response = await fetch("/api/nutritech/meal-plans/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planType,
          budgetTier,
          cuisinePreference: cuisine,
        }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setError(json.message ?? "Could not generate an AI meal plan.");
        return;
      }

      setDraftTitle(json.data.plan.title);
      setDraftNotes(json.data.plan.notes);
      setDraftDays(json.data.plan.days);
      setDraftSource("ai");
      setMessage("AI meal plan generated. Review it and adjust anything before saving.");
    } catch {
      setError("Network error while generating your AI meal plan.");
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleSavePlan = async () => {
    if (isPreview) {
      setError("Log in to save meal plans to your account.");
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
          source: draftSource,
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
          Generate a personalized AI plan or use built-in daily and weekly
          templates that respect your life stage, dietary preferences, allergies,
          and dislikes. No market prices are invented.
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
                disabled={generatingAi || saving}
                onClick={() => void handleGenerateWithAi()}
                className="inline-flex items-center gap-2 min-h-[44px] rounded-full bg-berry px-5 text-sm font-semibold text-white hover:bg-berry-dark transition-colors disabled:opacity-60 cursor-pointer"
              >
                {generatingAi ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {generatingAi ? "Generating with AI..." : "Generate with AI"}
              </button>
              <button
                type="button"
                disabled={generatingAi || saving}
                onClick={() => handleGenerate()}
                className="inline-flex items-center gap-2 min-h-[44px] rounded-full border border-sage-border bg-sage-soft px-5 text-sm font-semibold text-sage-dark hover:bg-sage hover:text-white transition-colors disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                Regenerate ideas
              </button>
              <button
                type="button"
                disabled={saving || generatingAi}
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {day.meals.map((meal) => {
                    const cardKey = `${day.dayLabel}-${meal.mealType}-${meal.title}`;
                    const portion = getLifeStagePortion(
                      meal.mealType,
                      meal.title,
                      profile.lifeStage
                    );
                    const adjustedCalories =
                      meal.estimatedCalories !== null
                        ? Math.round(meal.estimatedCalories * portion.scaleFactor)
                        : null;
                    const imageSrc = getMealImage(meal.title);
                    const isLogging = loggingKey === cardKey;
                    const isLogged = Boolean(loggedKeys[cardKey]);

                    return (
                      <article
                        key={cardKey}
                        className="rounded-3xl border border-line bg-cream/60 p-4 flex flex-col justify-between gap-3.5 transition-shadow hover:shadow-card"
                      >
                        <div className="flex gap-3.5 items-start">
                          <div className="relative h-24 w-24 sm:h-28 sm:w-28 rounded-2xl overflow-hidden border border-white shadow-xs shrink-0 bg-[#faf1f6]">
                            <Image
                              src={imageSrc}
                              alt={meal.title}
                              fill
                              sizes="112px"
                              className="object-cover"
                            />
                          </div>

                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-sage-dark">
                                {meal.mealType}
                              </span>
                              {adjustedCalories !== null && (
                                <span className="text-xs font-medium text-ink-soft">
                                  ~{adjustedCalories} kcal est.
                                </span>
                              )}
                            </div>

                            <p className="text-sm font-semibold text-ink leading-snug">
                              {meal.title}
                            </p>

                            <p className="text-xs text-ink-muted leading-relaxed">
                              {meal.description}
                            </p>
                          </div>
                        </div>

                        {/* Life-stage recommended quantity */}
                        <div className="rounded-2xl border border-sage-border/80 bg-sage-soft/55 px-3.5 py-2 space-y-0.5">
                          <p className="text-[11px] font-semibold text-sage-dark">
                            Recommended for {profile.lifeStage}:{" "}
                            <span className="text-ink">{portion.portionText}</span>
                          </p>
                          <p className="text-[10px] text-ink-muted">
                            {portion.stageNote} · approximate educational estimate
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                          <div className="flex flex-wrap gap-1">
                            {meal.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-surface border border-line px-2 py-0.5 text-[10px] font-medium text-ink-muted"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>

                          <div className="flex items-center gap-2">
                            {isLogged && (
                              <Link
                                href="/nutritech/diary"
                                className="text-[11px] font-semibold text-sage-dark hover:underline whitespace-nowrap"
                              >
                                View Diary →
                              </Link>
                            )}
                            <button
                              type="button"
                              disabled={isLogging}
                              onClick={() =>
                                void handleAddMealToDiary(cardKey, meal)
                              }
                              className={`inline-flex items-center gap-1.5 min-h-[36px] rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap ${
                                isLogged
                                  ? "bg-sage-soft text-sage-dark border border-sage-border"
                                  : "bg-sage text-white hover:bg-sage-dark"
                              }`}
                            >
                              {isLogged ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  Added to Diary
                                </>
                              ) : isLogging ? (
                                "Adding..."
                              ) : (
                                <>
                                  <Plus className="h-3.5 w-3.5" />
                                  Add to Food Diary
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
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
                to save a plan to your account.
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
                          setDraftSource(plan.source);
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

          <SmartSubstitutionsEmbedded />
        </div>
      )}

      {activeTab === "pantry" && (
        <PantryMatcherSection
          lifeStage={profile.lifeStage}
          isPreview={isPreview}
          onStatusMessage={(msg, err) => {
            setMessage(msg);
            setError(err);
          }}
        />
      )}
    </div>
  );
}
