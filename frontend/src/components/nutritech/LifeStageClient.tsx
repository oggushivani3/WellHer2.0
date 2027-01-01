"use client";

import Image from "next/image";
import { useState } from "react";
import {
  Baby,
  CheckCircle2,
  HeartHandshake,
  Info,
  Save,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  MOTHERHOOD_PHASES,
  type MotherhoodPhaseId,
} from "@/lib/nutriher/motherhood-journey";
import type {
  CuisineTag,
  LifeStage,
  NutritionProfileDTO,
  PregnancyTrimester,
} from "@/types/nutrition";
import {
  BotanicalBranchAccent,
  ClayLotusEmblem,
} from "@/components/common/BotanicalIllustrations";
import {
  COMMON_ALLERGY_OPTIONS,
  DIETARY_PREFERENCE_OPTIONS,
  LIFE_STAGES,
  LIFE_STAGE_GUIDES,
  WELLNESS_GOAL_OPTIONS,
} from "@/lib/nutritech/life-stage";

interface LifeStageClientProps {
  initialProfile: NutritionProfileDTO;
  suggestedStage: LifeStage | null;
  ageYears: number | null;
  isPreview?: boolean;
}

function toggleChip(list: string[], value: string): string[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

export function LifeStageClient({
  initialProfile,
  suggestedStage,
  ageYears,
  isPreview = false,
}: LifeStageClientProps) {
  const [lifeStage, setLifeStage] = useState<LifeStage>(initialProfile.lifeStage);
  const [confirmed, setConfirmed] = useState<boolean>(
    initialProfile.lifeStageConfirmed
  );
  const [trimester, setTrimester] = useState<PregnancyTrimester>(
    initialProfile.trimester
  );
  const [motherhoodPhase, setMotherhoodPhase] = useState<MotherhoodPhaseId>(
    initialProfile.lifeStage === "Breastfeeding"
      ? "breastfeeding"
      : initialProfile.trimester === "second"
        ? "trimester-2"
        : initialProfile.trimester === "third"
          ? "trimester-3"
          : "trimester-1"
  );
  const [parentNote, setParentNote] = useState(
    initialProfile.parentGuardianNote
  );
  const [dietaryPreferences, setDietaryPreferences] = useState<string[]>(
    initialProfile.dietaryPreferences
  );
  const [allergies, setAllergies] = useState<string[]>(initialProfile.allergies);
  const [goals, setGoals] = useState<string[]>(initialProfile.goals);
  const [cuisinePreference, setCuisinePreference] = useState<CuisineTag>(
    initialProfile.cuisinePreference
  );
  const [dislikesInput, setDislikesInput] = useState(
    initialProfile.dislikes.join(", ")
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const guide = LIFE_STAGE_GUIDES[lifeStage];

  const handleStageSelect = (nextStage: LifeStage) => {
    setLifeStage(nextStage);
    if (nextStage === "Pregnancy") {
      setMotherhoodPhase(
        trimester === "second"
          ? "trimester-2"
          : trimester === "third"
            ? "trimester-3"
            : "trimester-1"
      );
    } else if (nextStage === "Breastfeeding") {
      setTrimester(null);
      setMotherhoodPhase("breastfeeding");
    } else {
      setTrimester(null);
    }
    setMessage(null);
  };

  const activeMotherhoodGuide =
    MOTHERHOOD_PHASES.find((phase) => phase.id === motherhoodPhase) ??
    MOTHERHOOD_PHASES[0];

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (!confirmed) {
      setError("Please confirm your selected life stage before saving.");
      return;
    }

    if (isPreview) {
      setError("Sign in to save your life-stage preferences.");
      return;
    }

    const dislikes = dislikesInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 20);

    setSaving(true);
    try {
      const response = await fetch("/api/nutritech/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lifeStage,
          lifeStageConfirmed: true,
          trimester: lifeStage === "Pregnancy" ? trimester : null,
          dietaryPreferences,
          allergies,
          dislikes,
          goals,
          cuisinePreference,
          parentGuardianNote: lifeStage === "Childhood" ? parentNote.trim() : "",
        }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setError(json.message ?? "Could not save your life-stage settings.");
        return;
      }
      setMessage("Life-stage preferences saved. Your Meal Planner will use these automatically!");
    } catch {
      setError("Network error while saving life-stage preferences.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Botanical Bloom Hero */}
      <section className="relative overflow-hidden rounded-[2.25rem] border border-[#f9a8d4]/60 bg-gradient-to-br from-[#d1fae5]/75 via-[#fff9f5] to-[#e9d5ff]/70 p-6 sm:p-8 shadow-soft">
        <BotanicalBranchAccent className="pointer-events-none absolute -top-3 -right-3 w-28 h-28 opacity-75 animate-botanical-sway hidden sm:block" />
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-[#a7f3d0] px-3.5 py-1 text-xs font-semibold text-[#347d69]">
              <Sparkles className="h-3.5 w-3.5" />
              Botanical Bloom · Life-Stage Nutrition Care
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#56345f]">
              Guidance that fits your chapter
            </h1>
            <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
              Choose the stage that describes you right now. WellHer{" "}
              <strong>never assumes pregnancy or breastfeeding from age alone</strong>{" "}
              — you always confirm what feels right for you.
            </p>

            {suggestedStage && ageYears !== null && (
              <div className="inline-flex flex-wrap items-center gap-2 rounded-2xl bg-white/95 border border-[#f9a8d4] px-4 py-2 text-xs text-[#56345f]">
                <Info className="h-4 w-4 text-[#347d69] shrink-0" />
                <span>
                  Based on your profile date of birth (age {ageYears}), a starting
                  suggestion is <strong>{suggestedStage}</strong>.
                </span>
                {lifeStage !== suggestedStage && (
                  <button
                    type="button"
                    onClick={() => handleStageSelect(suggestedStage)}
                    className="font-semibold text-[#347d69] underline cursor-pointer"
                  >
                    Select {suggestedStage}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 flex justify-center lg:justify-end">
            <div className="relative w-44 h-44 sm:w-48 sm:h-48">
              <div className="relative h-full w-full rounded-[2rem] overflow-hidden border-2 border-white shadow-hover bg-[#e8f8f0] animate-float-slow">
                <Image
                  src="/images/bloom-hero-bowl.jpg"
                  alt="Pastel 3D ceramic bowl representing gentle balanced nutrition across every life stage"
                  fill
                  sizes="192px"
                  className="object-cover scale-[1.03]"
                />
              </div>
              <div className="flex items-center justify-center h-12 w-12 rounded-2xl bg-white/95 border border-[#f9a8d4] shadow-card absolute -bottom-2 -left-2 animate-float-delayed">
                <ClayLotusEmblem className="w-9 h-9" />
              </div>
            </div>
          </div>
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

      <form onSubmit={handleSave} className="space-y-6">
        {/* 6 Life Stages Grid */}
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">
            1. Select your life stage
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {LIFE_STAGES.map((stage) => {
              const info = LIFE_STAGE_GUIDES[stage];
              const selected = lifeStage === stage;
              return (
                <button
                  key={stage}
                  type="button"
                  onClick={() => handleStageSelect(stage)}
                  className={`text-left rounded-3xl border p-4 sm:p-5 cursor-pointer flex items-start gap-3.5 bloom-card-3d ${
                    selected
                      ? "bg-gradient-to-br from-[#d1fae5]/85 via-white to-[#fff9f5] border-[#347d69] shadow-card ring-2 ring-[#a7f3d0]/80"
                      : "bg-gradient-to-br from-white via-[#fff9f5] to-[#fce7f3]/35 border-[#f9d8e9] hover:border-[#347d69]/60"
                  }`}
                >
                  <div className="relative h-14 w-14 sm:h-16 sm:w-16 rounded-2xl overflow-hidden border border-line bg-[#faf1f6] shrink-0 shadow-xs">
                    <Image
                      src={info.image}
                      alt={info.imageAlt}
                      fill
                      sizes="64px"
                      className="object-cover object-top"
                      unoptimized={info.image.endsWith(".svg")}
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-ink">{stage}</span>
                      {selected && (
                        <CheckCircle2 className="h-5 w-5 text-sage-dark shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] font-medium text-sage-dark">
                      {info.ageRangeLabel}
                    </p>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      {info.tagline}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Conditional Trimester Selector for Pregnancy */}
        {lifeStage === "Pregnancy" && (
          <section className="rounded-3xl border border-berry-border bg-berry-soft/45 p-5 sm:p-6 space-y-3">
            <h3 className="font-semibold text-ink flex items-center gap-2">
              <HeartHandshake className="h-4 w-4 text-berry-dark" />
              Select pregnancy trimester (optional)
            </h3>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["first", "1st Trimester (Weeks 1–12)"],
                  ["second", "2nd Trimester (Weeks 13–26)"],
                  ["third", "3rd Trimester (Weeks 27–40)"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    setTrimester(value);
                    setMotherhoodPhase(
                      value === "first"
                        ? "trimester-1"
                        : value === "second"
                          ? "trimester-2"
                          : "trimester-3"
                    );
                  }}
                  className={`min-h-[42px] rounded-full border px-4 text-xs sm:text-sm font-medium cursor-pointer ${
                    trimester === value
                      ? "bg-berry text-white border-berry"
                      : "bg-surface text-ink border-line-strong hover:bg-berry-soft"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">
              Always follow personalized prenatal guidance and supplement advice
              from your OB-GYN or midwife.
            </p>
          </section>
        )}

        {/* Conditional Motherhood Nutrition Journey (Pregnancy, Postpartum & Breastfeeding) */}
        {(lifeStage === "Pregnancy" || lifeStage === "Breastfeeding") && (
          <section className="rounded-[2rem] border border-berry-border bg-gradient-to-br from-berry-soft/65 via-surface to-peach-soft/35 p-6 sm:p-7 shadow-card space-y-5">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-berry-border px-3 py-1 text-xs font-semibold text-berry-dark">
                <Baby className="h-3.5 w-3.5" />
                Motherhood Nutrition Journey
              </span>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Trimester, postpartum &amp; breastfeeding guide
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                Explore gentle educational nourishment ideas across every stage
                of motherhood right here inside Life-Stage Care.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {MOTHERHOOD_PHASES.map((phase) => (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => {
                    setMotherhoodPhase(phase.id);
                    if (lifeStage === "Pregnancy") {
                      if (phase.id === "trimester-1") setTrimester("first");
                      if (phase.id === "trimester-2") setTrimester("second");
                      if (phase.id === "trimester-3") setTrimester("third");
                    }
                  }}
                  className={`min-h-[40px] rounded-full border px-4 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                    motherhoodPhase === phase.id
                      ? "bg-berry text-white border-berry"
                      : "bg-surface text-ink-muted border-line-strong hover:text-ink"
                  }`}
                >
                  {phase.title}
                </button>
              ))}
            </div>

            <div className="rounded-3xl border border-line bg-surface/95 p-5 sm:p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-berry-dark">
                  {activeMotherhoodGuide.subtitle}
                </p>
                <h3 className="font-display text-xl font-semibold text-ink mt-0.5">
                  {activeMotherhoodGuide.title} nourishment guide
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {activeMotherhoodGuide.focusNutrients.map((n) => (
                  <span
                    key={n}
                    className="rounded-full bg-lavender-soft border border-lavender-border px-3 py-1 text-xs font-semibold text-lavender-dark"
                  >
                    {n}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-sage-border/80 bg-sage-soft/45 p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-sage-dark">
                    Indian Meal Ideas
                  </p>
                  <ul className="space-y-1.5 text-sm text-ink">
                    {activeMotherhoodGuide.indianMeals.map((m) => (
                      <li key={m}>• {m}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-sky-border/80 bg-sky-soft/45 p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-sky">
                    International Meal Ideas
                  </p>
                  <ul className="space-y-1.5 text-sm text-ink">
                    {activeMotherhoodGuide.internationalMeals.map((m) => (
                      <li key={m}>• {m}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">
                  Comfort &amp; everyday rhythm tips
                </p>
                <ul className="space-y-1 text-sm text-ink-muted">
                  {activeMotherhoodGuide.comfortTips.map((t) => (
                    <li key={t}>• {t}</li>
                  ))}
                </ul>
              </div>

              <p className="flex items-start gap-2 rounded-2xl border border-peach-border bg-peach-soft/55 p-3.5 text-xs text-ink leading-relaxed">
                <ShieldCheck className="h-4 w-4 text-peach-dark shrink-0 mt-0.5" />
                <span>{activeMotherhoodGuide.safetyNote}</span>
              </p>
            </div>
          </section>
        )}

        {/* Conditional Parent/Guardian Note for Childhood */}
        {lifeStage === "Childhood" && (
          <section className="rounded-3xl border border-peach-border bg-peach-soft/55 p-5 sm:p-6 space-y-3">
            <h3 className="font-semibold text-ink flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-peach-dark" />
              Parent / guardian note
            </h3>
            <p className="text-xs text-ink-muted leading-relaxed">
              For children under 13, a parent or guardian should supervise food
              logging, allergies, and growth conversations with a pediatrician.
            </p>
            <textarea
              rows={2}
              value={parentNote}
              onChange={(e) => setParentNote(e.target.value)}
              placeholder="Optional note (e.g., school lunch preferences, guardian review note)..."
              className="w-full rounded-2xl border border-line-strong bg-surface p-3 text-base sm:text-sm focus:outline-none focus:border-peach"
            />
          </section>
        )}

        {/* Educational Stage Guide */}
        <section className="rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-berry-dark">
              Educational Guide · {guide.stage}
            </p>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Key nourishment focus areas
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              {guide.summary}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {guide.keyNutrients.map((nutrient) => (
              <span
                key={nutrient}
                className="rounded-full bg-lavender-soft border border-lavender-border px-3 py-1 text-xs font-semibold text-lavender-dark"
              >
                {nutrient}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="rounded-2xl border border-sage-border/70 bg-sage-soft/45 p-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-sage-dark">
                Indian Everyday Ideas
              </p>
              <ul className="space-y-1.5 text-sm text-ink">
                {guide.indianExamples.map((ex) => (
                  <li key={ex}>• {ex}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-sky-border/70 bg-sky-soft/45 p-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-sky">
                International Everyday Ideas
              </p>
              <ul className="space-y-1.5 text-sm text-ink">
                {guide.internationalExamples.map((ex) => (
                  <li key={ex}>• {ex}</li>
                ))}
              </ul>
            </div>
          </div>

          <p className="text-xs text-ink-muted italic">{guide.gentleTip}</p>
        </section>

        {/* Preferences, Allergies, Goals, Dislikes */}
        <section className="rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card space-y-6">
          <h2 className="font-display text-xl font-semibold text-ink">
            2. Personalize your food preferences
          </h2>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">
              Cuisine preference
            </p>
            <div className="flex flex-wrap gap-2">
              {(["Both", "Indian", "International"] as const).map((cuisine) => (
                <button
                  key={cuisine}
                  type="button"
                  onClick={() => setCuisinePreference(cuisine)}
                  className={`min-h-[40px] rounded-full border px-4 text-sm font-medium cursor-pointer ${
                    cuisinePreference === cuisine
                      ? "bg-sage text-white border-sage"
                      : "bg-cream text-ink border-line-strong"
                  }`}
                >
                  {cuisine === "Both" ? "Indian & International" : cuisine}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">
              Dietary preferences
            </p>
            <div className="flex flex-wrap gap-2">
              {DIETARY_PREFERENCE_OPTIONS.map((opt) => {
                const active = dietaryPreferences.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      setDietaryPreferences((prev) => toggleChip(prev, opt))
                    }
                    className={`min-h-[38px] rounded-full border px-3.5 text-xs font-medium cursor-pointer ${
                      active
                        ? "bg-sage-soft border-sage text-sage-dark"
                        : "bg-surface border-line text-ink-muted hover:border-line-strong"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">
              Allergies to exclude in meal plans
            </p>
            <div className="flex flex-wrap gap-2">
              {COMMON_ALLERGY_OPTIONS.map((opt) => {
                const active = allergies.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAllergies((prev) => toggleChip(prev, opt))}
                    className={`min-h-[38px] rounded-full border px-3.5 text-xs font-medium cursor-pointer ${
                      active
                        ? "bg-berry-soft border-berry text-berry-dark"
                        : "bg-surface border-line text-ink-muted hover:border-line-strong"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">
              Gentle wellness goals
            </p>
            <div className="flex flex-wrap gap-2">
              {WELLNESS_GOAL_OPTIONS.map((opt) => {
                const active = goals.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setGoals((prev) => toggleChip(prev, opt))}
                    className={`min-h-[38px] rounded-full border px-3.5 text-xs font-medium cursor-pointer ${
                      active
                        ? "bg-lavender-soft border-lavender text-lavender-dark"
                        : "bg-surface border-line text-ink-muted hover:border-line-strong"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block space-y-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">
            Disliked foods (comma separated)
            <input
              type="text"
              value={dislikesInput}
              onChange={(e) => setDislikesInput(e.target.value)}
              placeholder="e.g., bitter gourd, mushroom, brinjal"
              className="w-full min-h-[44px] rounded-2xl border border-line-strong bg-cream/50 px-4 text-base sm:text-sm font-normal normal-case tracking-normal text-ink focus:outline-none focus:border-sage"
            />
          </label>

          {/* Explicit confirmation */}
          <label className="flex items-start gap-3 rounded-2xl border border-sage-border bg-sage-soft/45 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-sage"
            />
            <span className="text-sm text-ink leading-relaxed">
              I confirm that <strong>{lifeStage}</strong>
              {lifeStage === "Pregnancy" && trimester
                ? ` (${trimester} trimester)`
                : ""}{" "}
              is the life stage I want WellHer to use for meal ideas and
              educational guidance.
            </span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] rounded-full bg-sage text-white px-7 text-sm font-semibold hover:bg-sage-dark transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving preferences..." : "Confirm & save life stage"}
          </button>
        </section>
      </form>
    </div>
  );
}
