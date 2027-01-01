"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
  Stethoscope,
  Volume2,
  XCircle,
} from "lucide-react";
import {
  NARRATION_LANGUAGES,
  NARRATION_UI_COPY,
  useVoiceNarration,
  type NarrationLanguage,
  type NarrationSegment,
} from "../explore/narration";
import {
  MYTH_PAGE_UI,
  MYTH_QUIZ_QUESTIONS,
  MYTH_TOPICS,
  type MythTopicId,
} from "./mythVsFactData";
import { MythTopicIllustration } from "./MythVsFactVisuals";

const LANG_STORAGE_KEY = "cyclher.myth.lang";
const EXPLORED_STORAGE_KEY = "cyclher.myth.explored";
const OPTION_LETTERS = ["A", "B", "C", "D"] as const;
const VALID_TOPIC_IDS = new Set<MythTopicId>(MYTH_TOPICS.map((t) => t.id));

export function MythVsFactExperience() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [revealedIds, setRevealedIds] = useState<Partial<Record<MythTopicId, boolean>>>({});
  const [exploredIds, setExploredIds] = useState<Partial<Record<MythTopicId, boolean>>>({});
  const [flipKey, setFlipKey] = useState(0);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Partial<Record<number, number>>>({});
  const [quizFinished, setQuizFinished] = useState(false);

  const quizRef = useRef<HTMLElement | null>(null);
  const cardsRef = useRef<HTMLElement | null>(null);

  const narration = useVoiceNarration("en");
  const {
    selectedLanguage: lang,
    syncLanguageSilently,
    play: playNarration,
    pause: pauseNarration,
    resume: resumeNarration,
    stop: stopNarration,
    status: narrationStatus,
    availability,
    activeSegmentId,
  } = narration;

  // Restore preferred language & actual explored topics safely after hydration.
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        const savedLang = window.localStorage.getItem(LANG_STORAGE_KEY);
        if (savedLang === "en" || savedLang === "te" || savedLang === "hi") {
          syncLanguageSilently(savedLang);
        }
        const rawExplored = window.localStorage.getItem(EXPLORED_STORAGE_KEY);
        if (rawExplored) {
          const parsed: unknown = JSON.parse(rawExplored);
          if (Array.isArray(parsed)) {
            const next: Partial<Record<MythTopicId, boolean>> = {};
            for (const id of parsed) {
              if (typeof id === "string" && VALID_TOPIC_IDS.has(id as MythTopicId)) {
                next[id as MythTopicId] = true;
              }
            }
            setExploredIds(next);
          }
        }
      } catch {
        // Ignore storage access errors in private browsing modes.
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [syncLanguageSilently]);

  // Honor URL hash when linked from another FemTech page (e.g. /femtech/myths#cramps-pain).
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (!hash) return;
      const matchIdx = MYTH_TOPICS.findIndex((t) => t.id === hash);
      if (matchIdx >= 0) {
        setActiveIndex(matchIdx);
      }
    };
    const rafId = window.requestAnimationFrame(syncFromHash);
    window.addEventListener("hashchange", syncFromHash);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("hashchange", syncFromHash);
    };
  }, []);

  // Stop speech cleanly if the user navigates away.
  useEffect(() => {
    return () => {
      stopNarration();
    };
  }, [stopNarration]);

  const ui = MYTH_PAGE_UI[lang];
  const topic = MYTH_TOPICS[activeIndex] ?? MYTH_TOPICS[0];
  const content = topic.content[lang];
  const isRevealed = Boolean(revealedIds[topic.id]);
  const exploredCount = Object.values(exploredIds).filter(Boolean).length;
  const allExplored = exploredCount === MYTH_TOPICS.length;

  const activeSegments: readonly NarrationSegment[] = useMemo(() => {
    if (!isRevealed) {
      return [
        {
          id: `${topic.id}-myth`,
          label: ui.mythBadge,
          text: content.narrationMyth,
        },
      ];
    }
    return [
      {
        id: `${topic.id}-fact`,
        label: ui.factBadge,
        text: content.narrationFact,
      },
    ];
  }, [content.narrationFact, content.narrationMyth, isRevealed, topic.id, ui.factBadge, ui.mythBadge]);

  const isNarratingCurrentCard =
    (narrationStatus === "playing" || narrationStatus === "paused") &&
    activeSegmentId !== null &&
    activeSegments.some((s) => s.id === activeSegmentId);

  const handleLanguageChange = useCallback(
    (nextLang: NarrationLanguage) => {
      stopNarration();
      syncLanguageSilently(nextLang);
      try {
        window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
      } catch {
        // Ignore storage write errors.
      }
    },
    [stopNarration, syncLanguageSilently]
  );

  const handleSelectTopic = (idx: number) => {
    const clamped = Math.max(0, Math.min(MYTH_TOPICS.length - 1, idx));
    stopNarration();
    setActiveIndex(clamped);
    setFlipKey((k) => k + 1);
  };

  const handleToggleReveal = () => {
    stopNarration();
    const nextReveal = !isRevealed;
    setRevealedIds((prev) => ({ ...prev, [topic.id]: nextReveal }));
    if (nextReveal) {
      setExploredIds((prev) => {
        const updated = { ...prev, [topic.id]: true };
        try {
          const ids = Object.keys(updated).filter((k) => updated[k as MythTopicId]);
          window.localStorage.setItem(EXPLORED_STORAGE_KEY, JSON.stringify(ids));
        } catch {
          // Ignore storage write errors.
        }
        return updated;
      });
    }
    setFlipKey((k) => k + 1);
  };

  const handleResetProgress = () => {
    stopNarration();
    setExploredIds({});
    setRevealedIds({});
    try {
      window.localStorage.removeItem(EXPLORED_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  const handleListenCard = () => {
    playNarration(activeSegments, lang);
  };

  const handleJumpToQuiz = () => {
    stopNarration();
    quizRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleReviewCards = () => {
    stopNarration();
    cardsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Quiz derived values
  const quizQuestion = MYTH_QUIZ_QUESTIONS[quizIndex] ?? MYTH_QUIZ_QUESTIONS[0];
  const quizContent = quizQuestion.content[lang];
  const selectedOption = selectedAnswers[quizIndex];
  const hasAnsweredCurrent = selectedOption !== undefined;
  const isCurrentCorrect = selectedOption === quizQuestion.correctIndex;

  const totalScore = MYTH_QUIZ_QUESTIONS.reduce((sum, item, idx) => {
    return sum + (selectedAnswers[idx] === item.correctIndex ? 1 : 0);
  }, 0);

  const quizSegmentId = `quiz-${quizQuestion.id}`;
  const isNarratingQuiz =
    (narrationStatus === "playing" || narrationStatus === "paused") &&
    activeSegmentId === quizSegmentId;

  const handleListenQuiz = () => {
    playNarration(
      [
        {
          id: quizSegmentId,
          label: ui.questionCounter(quizIndex + 1, MYTH_QUIZ_QUESTIONS.length),
          text: quizContent.question,
        },
      ],
      lang
    );
  };

  const handleChooseOption = (optionIdx: number) => {
    if (hasAnsweredCurrent) return;
    stopNarration();
    setSelectedAnswers((prev) => ({ ...prev, [quizIndex]: optionIdx }));
  };

  const handleNextQuestion = () => {
    stopNarration();
    if (quizIndex + 1 < MYTH_QUIZ_QUESTIONS.length) {
      setQuizIndex(quizIndex + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const handleRetakeQuiz = () => {
    stopNarration();
    setQuizIndex(0);
    setSelectedAnswers({});
    setQuizFinished(false);
  };

  const scoreMessage =
    totalScore === MYTH_QUIZ_QUESTIONS.length
      ? ui.scoreMessageHigh
      : totalScore >= 3
        ? ui.scoreMessageMid
        : ui.scoreMessageLow;

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      {/* Subtle inline flip/reveal transition keyframes (respects reduced motion) */}
      <style>{`
        @keyframes mfCardReveal {
          0% {
            opacity: 0;
            transform: perspective(1000px) rotateY(8deg) scale(0.985);
          }
          100% {
            opacity: 1;
            transform: perspective(1000px) rotateY(0deg) scale(1);
          }
        }
        .mf-card-animate {
          animation: mfCardReveal 340ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .mf-card-animate {
            animation: none;
          }
        }
      `}</style>

      {/* Existing FemTech Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/femtech"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-4 py-1.5 text-xs font-semibold text-[#3D1833] shadow-xs transition-colors hover:bg-[#F7E0E4]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
            Back to FemTech
          </Link>
          <Link
            href="/femtech/calendar"
            className="inline-flex min-h-9 items-center rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-3.5 py-1.5 text-xs font-semibold text-[#5C4450] hover:bg-[#F7E0E4] hover:text-[#3D1833]"
          >
            Cycle Calendar
          </Link>
          <Link
            href="/femtech/symptoms"
            className="inline-flex min-h-9 items-center rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-3.5 py-1.5 text-xs font-semibold text-[#5C4450] hover:bg-[#F7E0E4] hover:text-[#3D1833]"
          >
            Symptom Journal
          </Link>
          <Link
            href="/femtech/insights"
            className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-3.5 py-1.5 text-xs font-semibold text-[#5C4450] hover:bg-[#F7E0E4] hover:text-[#3D1833]"
          >
            Monthly Insights
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
        <Link
          href="/femtech/hormones"
          className="inline-flex min-h-9 items-center rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-3.5 py-1.5 text-xs font-semibold text-[#5C4450] hover:bg-[#F7E0E4] hover:text-[#3D1833]"
        >
          Cycle & Hormone Explorer
        </Link>
      </div>

      {/* Hero Header Card (Blush-Pink & Warm Cream Theme) */}
      <header className="rounded-[2rem] border border-[#E8D5DA] bg-gradient-to-br from-[#F9ECEA] via-[#F6E6E7] to-[#F2DCE1] p-6 shadow-[0_18px_42px_-26px_rgba(61,24,51,0.2)] sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8F3F5E]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {ui.eyebrow}
            </p>
            <h1 className="font-display text-3xl font-semibold leading-tight text-[#3D1833] sm:text-4xl">
              {ui.title}
            </h1>
            <p className="text-sm leading-relaxed text-[#5E4752] sm:text-[15px]">
              {ui.subtitle}
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            {/* Language Switcher */}
            <div
              role="group"
              aria-label="Choose language"
              className="inline-flex items-center gap-1 rounded-full border border-[#E8D5DA] bg-[#FFFDFC]/90 p-1 shadow-xs"
            >
              {NARRATION_LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  aria-pressed={lang === item.code}
                  onClick={() => handleLanguageChange(item.code)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    lang === item.code
                      ? "bg-[#4A1D3D] text-white"
                      : "text-[#6E5960] hover:text-[#3D1833]"
                  }`}
                >
                  {item.nativeName}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-2 rounded-full border border-[#E8D5DA] bg-[#FFFDFC]/90 px-3.5 py-1.5 text-xs font-semibold tabular-nums text-[#4A1D3D]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
                <span>{ui.exploredLabel(exploredCount, MYTH_TOPICS.length)}</span>
                <span className="h-1.5 w-14 overflow-hidden rounded-full bg-[#EFE0E3]">
                  <span
                    className="block h-full rounded-full bg-[#8F3F5E] transition-all duration-300"
                    style={{
                      width: `${Math.round((exploredCount / MYTH_TOPICS.length) * 100)}%`,
                    }}
                  />
                </span>
                {exploredCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetProgress}
                    title={ui.resetProgress}
                    className="ml-0.5 cursor-pointer text-[10px] font-semibold text-[#8F3F5E] underline decoration-[#D4AAB6] hover:text-[#4A1D3D]"
                  >
                    {ui.resetProgress}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={handleJumpToQuiz}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#4A1D3D] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#36132C]"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {ui.jumpToQuiz}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 8-Topic Interactive Selector Grid */}
      <section ref={cardsRef} aria-label="Educational topics" className="space-y-4">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {MYTH_TOPICS.map((item, idx) => {
            const isActive = idx === activeIndex;
            const isDone = Boolean(exploredIds[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTopic(idx)}
                className={`group flex cursor-pointer items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 text-left transition-all ${
                  isActive
                    ? "border-[#4A1D3D] bg-[#4A1D3D] text-white shadow-[0_10px_22px_-12px_rgba(61,24,51,0.45)]"
                    : isDone
                      ? "border-[#E6C5CE] bg-[#FBF2F3] text-[#3D1833] hover:border-[#C899A7]"
                      : "border-[#EDE0DE] bg-[#FFFDFC] text-[#5C4450] hover:border-[#D7B9BE] hover:bg-[#FAF4F2]"
                }`}
              >
                <div className="min-w-0">
                  <span
                    className={`block text-[10px] font-semibold uppercase tracking-[0.12em] tabular-nums ${
                      isActive ? "text-[#F2DCE1]" : "text-[#8F3F5E]"
                    }`}
                  >
                    {String(item.order).padStart(2, "0")}
                  </span>
                  <span className="block text-xs font-semibold leading-snug">
                    {item.content[lang].topicTitle}
                  </span>
                </div>
                {isDone && (
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-[#F2DCE1] text-[#4A1D3D]"
                    }`}
                    aria-label="Explored"
                  >
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Featured Flip / Reveal Card */}
        <article
          key={`${topic.id}-${isRevealed ? "fact" : "myth"}-${flipKey}`}
          className="mf-card-animate overflow-hidden rounded-[2rem] border border-[#E8D5DA] bg-[#FFFDFC] p-5 shadow-[0_20px_50px_-26px_rgba(61,24,51,0.22)] sm:p-7"
        >
          {/* Card Header Bar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${
                  isRevealed
                    ? "bg-[#4A1D3D] text-white"
                    : "border border-[#E5C9D1] bg-[#F7E0E4] text-[#8F3F5E]"
                }`}
              >
                {isRevealed ? ui.factBadge : ui.mythBadge}
              </span>
              <span className="text-xs font-medium text-[#7A636C]">
                {activeIndex + 1} / {MYTH_TOPICS.length} · {content.topicTitle}
              </span>
            </div>

            {isRevealed && (
              <button
                type="button"
                onClick={handleToggleReveal}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#EDE0DE] bg-[#FAF4F2] px-5 py-2 text-xs font-semibold text-[#3D1833] transition-all hover:bg-[#F7E0E4]"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
                {ui.hideButton}
              </button>
            )}
          </div>

          {/* Card Body — Front (Myth) vs Back (Fact) */}
          {!isRevealed ? (
            <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
              <div className="md:col-span-5">
                <div className="overflow-hidden rounded-[1.5rem] border border-[#EDE0DE] bg-[#FAF4F2] p-2">
                  <MythTopicIllustration topicId={topic.id} className="h-52 w-full sm:h-56" />
                </div>
              </div>

              <div className="space-y-5 md:col-span-7">
                <blockquote className="font-display text-2xl font-semibold leading-snug text-[#3D1833] sm:text-[1.75rem]">
                  “{content.myth}”
                </blockquote>

                {/* Narration Controls for Myth */}
                <div className="space-y-2.5 rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2] p-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {!isNarratingCurrentCard && (
                      <button
                        type="button"
                        onClick={handleListenCard}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#4A1D3D] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#36132C]"
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {ui.listenMyth}
                      </button>
                    )}

                    {isNarratingCurrentCard && narrationStatus === "playing" && (
                      <button
                        type="button"
                        onClick={pauseNarration}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#4A1D3D] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#36132C]"
                      >
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        {ui.pause}
                      </button>
                    )}

                    {isNarratingCurrentCard && narrationStatus === "paused" && (
                      <button
                        type="button"
                        onClick={resumeNarration}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#4A1D3D] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#36132C]"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        {ui.resume}
                      </button>
                    )}

                    {isNarratingCurrentCard && (
                      <button
                        type="button"
                        onClick={stopNarration}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-3.5 py-1.5 text-xs font-semibold text-[#5C4450] hover:bg-[#F7E0E4]"
                      >
                        <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                        {ui.stop}
                      </button>
                    )}

                    {availability[lang] !== "available" && (
                      <span className="text-[11px] font-medium text-[#8F3F5E]">
                        {ui.voiceUnavailableNote}
                      </span>
                    )}
                  </div>

                  {isNarratingCurrentCard && (
                    <p
                      role="status"
                      aria-live="polite"
                      className="rounded-xl bg-[#FFFDFC] px-3 py-2 text-xs leading-relaxed text-[#3D1833]"
                    >
                      <span className="font-semibold text-[#8F3F5E]">
                        {ui.subtitleLabel}:{" "}
                      </span>
                      {content.narrationMyth}
                    </p>
                  )}
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleToggleReveal}
                    className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-[#4A1D3D] px-7 py-3 text-sm font-semibold text-white shadow-[0_12px_26px_-12px_rgba(61,24,51,0.5)] transition-all hover:-translate-y-0.5 hover:bg-[#36132C]"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    {ui.revealButton}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              {/* Left Column: Illustration + Did You Know */}
              <div className="space-y-3.5 md:col-span-5">
                <div className="overflow-hidden rounded-[1.5rem] border border-[#EDE0DE] bg-[#FAF4F2] p-2">
                  <MythTopicIllustration topicId={topic.id} className="h-48 w-full sm:h-52" />
                </div>

                <div className="rounded-2xl border border-[#EAD3BD] bg-[#FBF3EA] p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9A6332]">
                    <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                    {ui.didYouKnowTitle}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4F3B2D] sm:text-[13px]">
                    {content.didYouKnow}
                  </p>
                </div>
              </div>

              {/* Right Column: Explanation + Why It Matters + When to Consult */}
              <div className="space-y-4 md:col-span-7">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#8F3F5E] line-through decoration-[#C99EA9]">
                    “{content.myth}”
                  </p>
                  <h2 className="font-display text-2xl font-semibold leading-snug text-[#3D1833]">
                    {content.factHeadline}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#4F3B45] sm:text-[15px]">
                    {content.explanation}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#ECCFD6] bg-[#FDF4F6] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8F3F5E]">
                    {ui.whyMythIsWrongTitle}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#3D1833] sm:text-[13px]">
                    {content.whyMythIsWrong}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8F3F5E]">
                    {ui.whyItMattersTitle}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#3D1833] sm:text-[13px]">
                    {content.whyItMatters}
                  </p>
                </div>

                <div className="flex items-start gap-2.5 rounded-2xl border border-[#EED9DF] bg-[#FBF3F5] p-3.5">
                  <Stethoscope className="mt-0.5 h-4 w-4 shrink-0 text-[#8F3F5E]" aria-hidden="true" />
                  <p className="text-xs leading-relaxed text-[#5C4450]">
                    <span className="font-semibold text-[#3D1833]">
                      {ui.whenToConsultTitle}:{" "}
                    </span>
                    {content.whenToConsult}
                  </p>
                </div>

                {/* Narration Controls for Fact */}
                <div className="space-y-2 rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2] p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {!isNarratingCurrentCard && (
                      <button
                        type="button"
                        onClick={handleListenCard}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#4A1D3D] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#36132C]"
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {ui.listenFact}
                      </button>
                    )}

                    {isNarratingCurrentCard && narrationStatus === "playing" && (
                      <button
                        type="button"
                        onClick={pauseNarration}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#4A1D3D] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#36132C]"
                      >
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        {ui.pause}
                      </button>
                    )}

                    {isNarratingCurrentCard && narrationStatus === "paused" && (
                      <button
                        type="button"
                        onClick={resumeNarration}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#4A1D3D] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#36132C]"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        {ui.resume}
                      </button>
                    )}

                    {isNarratingCurrentCard && (
                      <button
                        type="button"
                        onClick={stopNarration}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-3.5 py-1.5 text-xs font-semibold text-[#5C4450] hover:bg-[#F7E0E4]"
                      >
                        <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                        {ui.stop}
                      </button>
                    )}

                    <span className="ml-auto text-[11px] font-medium text-[#7A636C]">
                      {ui.sourcePrefix} {topic.sourceLabel}
                    </span>
                  </div>

                  {availability[lang] !== "available" && (
                    <p className="text-[11px] font-medium text-[#8F3F5E]">
                      {ui.voiceUnavailableNote}
                    </p>
                  )}

                  {isNarratingCurrentCard && (
                    <p
                      role="status"
                      aria-live="polite"
                      className="rounded-xl bg-[#FFFDFC] px-3 py-2 text-xs leading-relaxed text-[#3D1833]"
                    >
                      <span className="font-semibold text-[#8F3F5E]">
                        {ui.subtitleLabel}:{" "}
                      </span>
                      {content.explanation}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Previous / Progress Dots / Next Navigation */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0E3E6] pt-4">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => handleSelectTopic(activeIndex - 1)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-4 py-2 text-xs font-semibold text-[#3D1833] hover:bg-[#F7E0E4] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              {ui.prevTopic}
            </button>

            <div className="flex items-center gap-1.5" aria-label="Topic progress">
              {MYTH_TOPICS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Topic ${item.order}: ${item.content[lang].topicTitle}`}
                  onClick={() => handleSelectTopic(idx)}
                  className={`h-2.5 cursor-pointer rounded-full transition-all ${
                    idx === activeIndex
                      ? "w-7 bg-[#4A1D3D]"
                      : exploredIds[item.id]
                        ? "w-2.5 bg-[#C58A9D]"
                        : "w-2.5 bg-[#E7D3D9] hover:bg-[#C58A9D]"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              disabled={activeIndex >= MYTH_TOPICS.length - 1}
              onClick={() => handleSelectTopic(activeIndex + 1)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#8F3F5E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4A1D3D] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {ui.nextTopic}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </article>

        {/* Completion Callout once all 8 topics are explored */}
        {allExplored && (
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#E6C5CE] bg-gradient-to-r from-[#F9ECEA] to-[#F4DFE5] px-5 py-4 sm:flex-row sm:items-center">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#3D1833]">
              <Award className="h-5 w-5 shrink-0 text-[#8F3F5E]" aria-hidden="true" />
              {ui.allExploredBanner}
            </p>
            <button
              type="button"
              onClick={handleJumpToQuiz}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#4A1D3D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#36132C]"
            >
              {ui.startQuizButton}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      {/* 5-Question Interactive Knowledge Challenge */}
      <section
        id="myth-quiz"
        ref={quizRef}
        aria-label="5-Question Knowledge Challenge"
        className="rounded-[2rem] border border-[#E8D5DA] bg-[#FFFDFC] p-6 shadow-[0_20px_50px_-26px_rgba(61,24,51,0.18)] sm:p-8"
      >
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8F3F5E]">
              {ui.quizEyebrow}
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-[#3D1833]">
              {ui.quizTitle}
            </h2>
            <p className="mt-1 text-sm text-[#5E4752]">{ui.quizSubtitle}</p>
          </div>
          {!quizFinished && (
            <span className="shrink-0 rounded-full border border-[#EDE0DE] bg-[#FAF4F2] px-3.5 py-1.5 text-xs font-semibold tabular-nums text-[#4A1D3D]">
              {ui.questionCounter(quizIndex + 1, MYTH_QUIZ_QUESTIONS.length)}
            </span>
          )}
        </div>

        {/* Quiz Progress Bar */}
        {!quizFinished && (
          <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-[#F3E5E8]">
            <div
              className="h-full rounded-full bg-[#8F3F5E] transition-all duration-300"
              style={{
                width: `${((quizIndex + (hasAnsweredCurrent ? 1 : 0)) / MYTH_QUIZ_QUESTIONS.length) * 100}%`,
              }}
            />
          </div>
        )}

        {!quizFinished ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h3 className="max-w-3xl text-lg font-semibold leading-snug text-[#3D1833]">
                {quizContent.question}
              </h3>
              <div className="flex items-center gap-2">
                {!isNarratingQuiz ? (
                  <button
                    type="button"
                    onClick={handleListenQuiz}
                    className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#EDE0DE] bg-[#FAF4F2] px-3.5 py-1.5 text-xs font-semibold text-[#4A1D3D] hover:bg-[#F7E0E4]"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
                    {NARRATION_UI_COPY[lang].listen}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopNarration}
                    className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#4A1D3D] px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                    {ui.stop}
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {quizContent.options.map((option, idx) => {
                const isSelected = selectedOption === idx;
                const isRightOption = idx === quizQuestion.correctIndex;

                let stateClass =
                  "border-[#EDE0DE] bg-[#FAF4F2]/70 text-[#3D1833] hover:border-[#C99CA9] hover:bg-[#F7E6E9]";
                if (hasAnsweredCurrent) {
                  if (isRightOption) {
                    stateClass =
                      "border-[#3C6E54] bg-[#EFF7F2] text-[#224432]";
                  } else if (isSelected && !isRightOption) {
                    stateClass =
                      "border-[#B2534B] bg-[#FDF1F0] text-[#7A2D27]";
                  } else {
                    stateClass =
                      "border-[#EDE0DE] bg-[#FAF4F2]/40 text-[#867178]";
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={hasAnsweredCurrent}
                    onClick={() => handleChooseOption(idx)}
                    className={`flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-all disabled:cursor-default ${stateClass}`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          hasAnsweredCurrent && isRightOption
                            ? "bg-[#3C6E54] text-white"
                            : hasAnsweredCurrent && isSelected && !isRightOption
                              ? "bg-[#B2534B] text-white"
                              : "bg-[#FFFDFC] text-[#4A1D3D] ring-1 ring-[#E6D2D8]"
                        }`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span>{option}</span>
                    </span>
                    {hasAnsweredCurrent && isRightOption && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#3C6E54]" aria-hidden="true" />
                    )}
                    {hasAnsweredCurrent && isSelected && !isRightOption && (
                      <XCircle className="h-5 w-5 shrink-0 text-[#B2534B]" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {hasAnsweredCurrent && (
              <div
                role="status"
                aria-live="polite"
                className={`space-y-3 rounded-2xl border p-4 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:space-y-0 ${
                  isCurrentCorrect
                    ? "border-[#BCD7C8] bg-[#EFF7F2]"
                    : "border-[#E9C9C5] bg-[#FDF4F3]"
                }`}
              >
                <div className="space-y-1.5">
                  <p
                    className={`text-xs font-bold uppercase tracking-[0.1em] ${
                      isCurrentCorrect ? "text-[#2D5942]" : "text-[#8A342D]"
                    }`}
                  >
                    {isCurrentCorrect ? ui.correctLabel : ui.incorrectLabel}
                  </p>
                  <p className="text-xs font-semibold text-[#3D1833] sm:text-[13px]">
                    {ui.correctAnswerPrefix}{" "}
                    <span className="rounded-md bg-[#FFFDFC]/85 px-1.5 py-0.5 text-[#4A1D3D] ring-1 ring-[#E4D2D8]">
                      {OPTION_LETTERS[quizQuestion.correctIndex]}
                    </span>{" "}
                    — {quizContent.options[quizQuestion.correctIndex]}
                  </p>
                  <p className="text-sm leading-relaxed text-[#3D1833]">
                    {quizContent.explanation}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#4A1D3D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#36132C]"
                >
                  {quizIndex + 1 < MYTH_QUIZ_QUESTIONS.length
                    ? ui.nextQuestion
                    : ui.seeScore}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-[1.75rem] border border-[#E8D5DA] bg-gradient-to-br from-[#FAF4F2] via-[#F9ECEC] to-[#F2DCE2] p-6 text-center sm:p-9">
            {/* Score Ring Visual */}
            <div className="relative mx-auto mb-4 flex h-28 w-28 items-center justify-center">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="50" cy="50" r="42" fill="#FFFDFC" stroke="#E8D2D8" strokeWidth="8" />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="#4A1D3D"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${Math.round((totalScore / MYTH_QUIZ_QUESTIONS.length) * 264)} 264`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Award className="h-5 w-5 text-[#8F3F5E]" aria-hidden="true" />
                <span className="mt-0.5 text-xl font-bold tabular-nums text-[#3D1833]">
                  {totalScore}/{MYTH_QUIZ_QUESTIONS.length}
                </span>
              </div>
            </div>

            <span className="inline-block rounded-full border border-[#E6C5CE] bg-[#FFFDFC]/90 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8F3F5E]">
              {Math.round((totalScore / MYTH_QUIZ_QUESTIONS.length) * 100)}%
            </span>
            <h3 className="font-display mt-2.5 text-2xl font-semibold text-[#3D1833] sm:text-3xl">
              {ui.scoreHeading(totalScore, MYTH_QUIZ_QUESTIONS.length)}
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#5E4752]">
              {scoreMessage}
            </p>

            {/* Compact Question Breakdown Strip */}
            <div className="mx-auto mt-5 max-w-lg rounded-2xl border border-[#E8D5DA] bg-[#FFFDFC]/85 p-3.5">
              <p className="mb-2.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#8F3F5E]">
                {ui.scoreSummaryTitle}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {MYTH_QUIZ_QUESTIONS.map((item, idx) => {
                  const wasRight = selectedAnswers[idx] === item.correctIndex;
                  return (
                    <span
                      key={item.id}
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold tabular-nums ${
                        wasRight
                          ? "border-[#BCD7C8] bg-[#EFF7F2] text-[#2D5942]"
                          : "border-[#E9C9C5] bg-[#FDF4F3] text-[#8A342D]"
                      }`}
                    >
                      {wasRight ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      Q{idx + 1}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRetakeQuiz}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#4A1D3D] px-6 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#36132C]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {ui.retakeQuiz}
              </button>
              <button
                type="button"
                onClick={handleReviewCards}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#E8D5DA] bg-[#FFFDFC] px-6 py-2.5 text-xs font-semibold text-[#3D1833] hover:bg-[#F7E0E4]"
              >
                {ui.reviewCards}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Educational Responsibility Notice */}
      <footer className="flex items-start gap-2.5 rounded-2xl border border-[#EDE0DE] bg-[#F5ECEA] px-5 py-4 text-xs leading-relaxed text-[#6E5960]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8F3F5E]" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-[#3D1833]">
            {ui.disclaimerTitle}:{" "}
          </strong>
          {ui.disclaimerBody}
        </p>
      </footer>
    </div>
  );
}
