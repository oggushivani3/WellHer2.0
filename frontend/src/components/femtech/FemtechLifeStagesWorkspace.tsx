"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Languages,
  Sparkles,
} from "lucide-react";
import {
  LIFE_STAGES_LANGUAGE_CODES,
  LIFE_STAGES_LOCALES,
  type LifeStageId,
  type LifeStagesLanguage,
  type LifeStagesLocale,
} from "./lifeStagesData";
import { useLifeStagesLocale } from "./lifeStagesLanguage";

function StageAvatar({
  src,
  alt,
  sizes,
  className = "",
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
}) {
  const isSvg = src.endsWith(".svg");
  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes={sizes}
      className={`${
        isSvg ? "object-contain p-1.5" : "object-cover object-top"
      } ${className}`}
    />
  );
}

function LanguageSelect({
  locale,
  language,
  onChange,
  compact = false,
}: {
  locale: LifeStagesLocale;
  language: LifeStagesLanguage;
  onChange: (language: LifeStagesLanguage) => void;
  compact?: boolean;
}) {
  return (
    <label className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#E5D3D5] bg-[#FFFDFC] px-3 text-xs text-[#3D1833] shadow-xs">
      <Languages
        className="h-3.5 w-3.5 shrink-0 text-[#8F3F5E]"
        aria-hidden="true"
      />
      {!compact && (
        <span className="sr-only sm:not-sr-only">{locale.languageLabel}</span>
      )}
      <select
        aria-label={locale.languageLabel}
        value={language}
        onChange={(event) => onChange(event.target.value as LifeStagesLanguage)}
        className="max-w-28 cursor-pointer border-0 bg-transparent py-1.5 text-xs font-semibold text-[#3D1833] outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D3D]"
      >
        {LIFE_STAGES_LANGUAGE_CODES.map((code) => (
          <option key={code} value={code}>
            {LIFE_STAGES_LOCALES[code].languageName}
          </option>
        ))}
      </select>
    </label>
  );
}

const COMBINED_STAGE_IDS: readonly LifeStageId[] = [
  "childhood",
  "puberty",
  "reproductive-years",
  "pregnancy",
  "postpartum",
  "menopause",
];

function getDisplayTitle(
  id: LifeStageId,
  stageTitle: string
): string {
  if (id === "reproductive-years") {
    return "Young Adulthood & Reproductive Years";
  }
  return stageTitle;
}

export function FemtechLifeStagesPreview() {
  const { language, locale, setLanguage } = useLifeStagesLocale();
  const stages = COMBINED_STAGE_IDS.map((id) => locale.stages[id]);

  return (
    <section
      aria-labelledby="femtech-stage-preview"
      className="space-y-4 pt-1"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <h2
            id="femtech-stage-preview"
            className="shrink-0 font-display text-2xl font-semibold tracking-tight text-[#3D1833]"
          >
            {locale.journeyTitle}
          </h2>
          <span
            aria-hidden="true"
            className="hidden h-px flex-1 max-w-[180px] bg-[#E8D8D6] sm:inline-block"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <LanguageSelect
            locale={locale}
            language={language}
            onChange={setLanguage}
            compact
          />
          <Link
            href="/femtech/life-stages"
            className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#DEC9CC] bg-[#FFFDFC] px-4 py-1.5 text-xs font-semibold text-[#3D1833] shadow-xs transition-colors hover:bg-[#F7E0E4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D3D]"
          >
            {locale.viewJourney}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* 6 unique compact side-by-side life-stage cards (Adolescence & Reproductive combined) */}
      <div className="grid auto-rows-fr grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stages.map((stage) => (
          <Link
            key={stage.id}
            href={`/femtech/life-stages/${stage.id}`}
            className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#EDE0DE] bg-[#FFFDFC] shadow-[0_6px_18px_-14px_rgba(61,24,51,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D7B9BE] hover:shadow-[0_12px_24px_-16px_rgba(61,24,51,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D3D]"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F9EEF2]">
              <StageAvatar
                src={stage.image}
                alt={stage.imageAlt}
                sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 200px"
                className="transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </div>
            <div className="flex flex-1 items-center justify-between gap-2 px-3 py-2.5">
              <div className="min-w-0">
                <h3 className="truncate font-display text-xs font-semibold leading-snug text-[#3D1833] transition-colors group-hover:text-[#8F3F5E]">
                  {getDisplayTitle(stage.id, stage.title)}
                </h3>
                <p className="truncate text-[10.5px] text-[#7A636C]">
                  {stage.chapter}
                </p>
              </div>
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#EDE0DE] bg-[#FAF4F2] text-[#4A1D3D] transition-colors group-hover:border-[#E2C2C9] group-hover:bg-[#F7E0E4]">
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function FemtechLifeStagesWorkspace() {
  const { language, locale, setLanguage } = useLifeStagesLocale();
  const stages = COMBINED_STAGE_IDS.map((id) => locale.stages[id]);
  const [selectedId, setSelectedId] = useState<LifeStageId>("reproductive-years");
  const selectedStage = locale.stages[selectedId];
  const companionYoungAdult =
    selectedId === "reproductive-years"
      ? locale.stages["young-adulthood"]
      : null;

  const highlightTags = [
    selectedStage.sections.whatHappens.title,
    selectedStage.sections.bodyChanges.title,
    selectedStage.sections.wellbeing.title,
    selectedStage.sections.helpfulGuidance.title,
  ];

  return (
    <div className="space-y-7 pb-8 sm:space-y-9">
      {/* Clean Blush Header Banner (matching reference structure) */}
      <section
        aria-labelledby="life-stages-title"
        className="overflow-hidden rounded-[2rem] border border-[#EDE0DE] bg-gradient-to-r from-[#F9ECEA] via-[#F7E9EC] to-[#F2E0E7] p-6 shadow-[0_14px_34px_-22px_rgba(61,24,51,0.16)] sm:p-8"
      >
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3.5 lg:col-span-8">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#EDD8DA] bg-[#FFFDFC]/92 px-3.5 py-1 text-xs font-semibold text-[#5C2C49]">
              <Sparkles
                className="h-3.5 w-3.5 text-[#8F3F5E]"
                aria-hidden="true"
              />
              FemTech · {locale.journeyEyebrow}
            </p>
            <h1
              id="life-stages-title"
              className="font-display text-3xl font-semibold leading-tight tracking-tight text-[#3D1833] sm:text-4xl lg:text-[2.75rem]"
            >
              {locale.title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#5E4752] sm:text-[15px]">
              {locale.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <LanguageSelect
                locale={locale}
                language={language}
                onChange={setLanguage}
              />
              <Link
                href="/femtech"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#E5D3D5] bg-[#FFFDFC]/92 px-4 py-1.5 text-xs font-semibold text-[#3D1833] transition-colors hover:bg-[#F7E0E4]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {locale.backToOverview}
              </Link>
            </div>
          </div>

          <div className="hidden justify-end lg:col-span-4 lg:flex">
            <div className="relative h-36 w-36 overflow-hidden rounded-3xl border-2 border-[#FFFDFC] bg-[#FAF0F4] shadow-[0_14px_30px_-16px_rgba(61,24,51,0.22)]">
              <StageAvatar
                src={selectedStage.image}
                alt={selectedStage.imageAlt}
                sizes="144px"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 1. Side-by-Side Illustrated Life Stage Selector (matching reference screenshot) */}
      <section aria-labelledby="select-stage-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="select-stage-heading"
            className="font-display text-xl font-semibold text-[#3D1833] sm:text-2xl"
          >
            1. Select your life stage
          </h2>
          <p className="text-xs text-[#7A636C]">{locale.journeyDescription}</p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {stages.map((stage) => {
            const isSelected = stage.id === selectedId;
            const displayTitle = getDisplayTitle(stage.id, stage.title);
            return (
              <button
                key={stage.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedId(stage.id)}
                className={`group flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D3D] ${
                  isSelected
                    ? "border-[#8F3F5E] bg-[#FDF2F5] shadow-[0_10px_24px_-16px_rgba(74,29,61,0.28)] ring-2 ring-[#F0CCD6]"
                    : "border-[#EDE0DE] bg-[#FFFDFC] hover:-translate-y-0.5 hover:border-[#D7B9BE] hover:shadow-sm"
                }`}
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#F0DDE2] bg-[#FAF0F4]">
                  <StageAvatar
                    src={stage.image}
                    alt={stage.imageAlt}
                    sizes="64px"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-start justify-between gap-1.5">
                    <h3 className="font-display text-sm font-semibold leading-snug text-[#3D1833]">
                      {displayTitle}
                    </h3>
                    {isSelected && (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-[#8F3F5E]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="text-[11px] font-medium text-[#8F3F5E]">
                    {stage.chapter}
                  </p>
                  <p className="line-clamp-2 text-[11px] leading-relaxed text-[#6E5960]">
                    {stage.introduction}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Highlighted Educational Guide Panel (side-by-side clear breakdown) */}
      <section
        key={`${language}-${selectedStage.id}`}
        aria-live="polite"
        className="space-y-6 rounded-[2rem] border border-[#EDE0DE] bg-[#FFFDFC] p-6 shadow-[0_14px_34px_-22px_rgba(61,24,51,0.16)] animate-pop-in sm:p-8"
      >
        <div className="flex flex-col gap-5 border-b border-[#F1E4E2] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[#EED2D7] bg-[#FAF0F4] sm:h-24 sm:w-24">
              <StageAvatar
                src={selectedStage.image}
                alt={selectedStage.imageAlt}
                sizes="96px"
              />
            </div>
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8F3F5E]">
                Educational Guide · {locale.stageNumber} {selectedStage.number}
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#3D1833] sm:text-3xl">
                {getDisplayTitle(selectedStage.id, selectedStage.title)}
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-[#5E4752]">
                {selectedStage.introduction}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {companionYoungAdult && (
              <Link
                href="/femtech/life-stages/young-adulthood"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#EED2D7] bg-[#FBF0F2] px-4 py-2 text-xs font-semibold text-[#4A1D3D] transition-colors hover:bg-[#F7E0E4]"
              >
                {companionYoungAdult.title}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
            <Link
              href={`/femtech/life-stages/${selectedStage.id}`}
              className="inline-flex min-h-11 w-fit shrink-0 items-center gap-2 self-start rounded-full bg-[#4A1D3D] px-6 py-2.5 text-xs font-semibold text-white shadow-[0_10px_20px_-12px_rgba(61,24,51,0.48)] transition-all hover:-translate-y-0.5 hover:bg-[#36132C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D3D] sm:self-center sm:text-sm"
            >
              {locale.exploreMore}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Highlight Focus Pills */}
        <div className="flex flex-wrap gap-2">
          {highlightTags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[#EED2D7] bg-[#FBF0F2] px-3.5 py-1 text-xs font-semibold text-[#4A1D3D]"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Two Clear Side-by-Side Highlight Boxes */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2] p-5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F3F5E]">
              {selectedStage.sections.whatHappens.title}
            </h3>
            <ul className="space-y-2.5">
              {selectedStage.sections.whatHappens.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[#3D1833]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8F3F5E]"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 rounded-2xl border border-[#D8E1D3] bg-[#EFF4EC] p-5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#456B45]">
              {selectedStage.sections.helpfulGuidance.title}
            </h3>
            <ul className="space-y-2.5">
              {selectedStage.sections.helpfulGuidance.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[#2F3B2F]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#456B45]"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Combined Adolescence & Young Adulthood section shown right on the same page */}
        {companionYoungAdult && (
          <div className="space-y-3 rounded-2xl border border-[#EDE0DE] bg-[#FBF2F4] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#8F3F5E]">
                  Also in this chapter
                </p>
                <h3 className="font-display text-lg font-semibold text-[#3D1833]">
                  {companionYoungAdult.title}
                </h3>
              </div>
              <Link
                href="/femtech/life-stages/young-adulthood"
                className="inline-flex items-center gap-1 rounded-full border border-[#EED2D7] bg-[#FFFDFC] px-3.5 py-1.5 text-xs font-semibold text-[#4A1D3D] hover:bg-[#F7E0E4]"
              >
                {locale.exploreMore}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <p className="text-sm leading-relaxed text-[#5E4752]">
              {companionYoungAdult.introduction}
            </p>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {companionYoungAdult.sections.whatHappens.points
                .slice(0, 2)
                .map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 rounded-xl border border-[#EDE0DE] bg-[#FFFDFC] px-3.5 py-2.5 text-xs leading-relaxed text-[#3D1833]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8F3F5E]"
                    />
                    <span>{point}</span>
                  </li>
                ))}
            </ul>
          </div>
        )}

        <p className="rounded-xl border border-[#EDE0DE] bg-[#FAF4F2] px-4 py-2.5 text-xs italic text-[#6E5960]">
          {locale.choiceNote}
        </p>
      </section>

      <p className="rounded-2xl border border-[#EDE0DE] bg-[#F5ECEA] px-4 py-3 text-xs leading-relaxed text-[#6E5960]">
        {locale.educationNote}
      </p>
    </div>
  );
}
