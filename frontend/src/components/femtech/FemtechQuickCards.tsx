"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Droplet,
  HeartPulse,
  Sparkles,
  X,
} from "lucide-react";
import type { ApiResponse } from "@/types/api";
import type {
  CycleRecordsListData,
  MonthlyInsightsData,
} from "@/types/femtech";

type ActivePanel = "cycle" | "next-period" | "tips" | "wellness" | null;

interface QuickSummary {
  loaded: boolean;
  cycleDay: number | null;
  latestStartLabel: string | null;
  averageCycleLengthDays: number | null;
  estimatedDaysUntilNext: number | null;
  estimatedNextLabel: string | null;
  symptomEntriesThisMonth: number;
  totalRecordedCycles: number;
  consistencyPct: number;
  consistencyLabel: string;
}

const EMPTY_SUMMARY: QuickSummary = {
  loaded: false,
  cycleDay: null,
  latestStartLabel: null,
  averageCycleLengthDays: null,
  estimatedDaysUntilNext: null,
  estimatedNextLabel: null,
  symptomEntriesThisMonth: 0,
  totalRecordedCycles: 0,
  consistencyPct: 0,
  consistencyLabel: "Log to begin",
};

const MONTHLY_HEALTH_TIPS = [
  {
    id: "tip-1",
    tag: "Tip 01 · Nourishment",
    title: "Pair iron-rich foods with vitamin C",
    body: "During and after your period, pairing lentils, spinach, or beans with citrus, guava, or bell peppers helps your body absorb iron more comfortably.",
  },
  {
    id: "tip-2",
    tag: "Tip 02 · Daily Rhythm",
    title: "Match movement to your energy",
    body: "Energy often shifts across a cycle. On lower-energy days, gentle walking, stretching, and extra hydration can feel much better than high-intensity workouts.",
  },
  {
    id: "tip-3",
    tag: "Tip 03 · Self-Awareness",
    title: "Keep short notes for check-ups",
    body: "Recording just a date, symptom, and severity takes under a minute and makes conversations with a healthcare professional clearer and less stressful.",
  },
] as const;

function parseLocalDate(isoDate: string): Date | null {
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function getDaysBetween(from: Date, to: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const startUtc = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const endUtc = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((endUtc - startUtc) / msPerDay);
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function computeConsistency(
  totalCycles: number,
  symptomEntriesThisMonth: number,
  hasTwoCycles: boolean
): { pct: number; label: string } {
  // Simple, honest tracking-habit score (0–100) based solely on user activity.
  // NOT a medical or clinical health score.
  let score = 0;
  if (totalCycles >= 1) score += 35;
  if (hasTwoCycles) score += 20;
  if (symptomEntriesThisMonth >= 1) score += 25;
  if (symptomEntriesThisMonth >= 3) score += 20;

  if (score >= 80) return { pct: score, label: "Great job!" };
  if (score >= 50) return { pct: score, label: "Keep it up!" };
  if (score > 0) return { pct: score, label: "Nice start!" };
  return { pct: 0, label: "Log to start" };
}

export function FemtechQuickCards() {
  const [summary, setSummary] = useState<QuickSummary>(EMPTY_SUMMARY);
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [monthLabel, setMonthLabel] = useState("");

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setMonthLabel(
        new Date().toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        })
      );
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      fetch("/api/femtech/cycles", { cache: "no-store" })
        .then((r) =>
          r.ok
            ? (r.json() as Promise<ApiResponse<CycleRecordsListData>>)
            : null
        )
        .catch(() => null),
      fetch("/api/femtech/insights", { cache: "no-store" })
        .then((r) =>
          r.ok
            ? (r.json() as Promise<ApiResponse<MonthlyInsightsData>>)
            : null
        )
        .catch(() => null),
    ]).then(([cyclesRes, insightsRes]) => {
      if (cancelled) return;

      const records = cyclesRes?.success ? cyclesRes.data.records : [];
      const sorted = [...records].sort((a, b) =>
        b.startDate.localeCompare(a.startDate)
      );
      const latest = sorted[0];
      const today = new Date();

      let cycleDay: number | null = null;
      let latestStartLabel: string | null = null;
      let latestStart: Date | null = null;
      if (latest) {
        latestStart = parseLocalDate(latest.startDate);
        if (latestStart) {
          latestStartLabel = formatShortDate(latestStart);
          const diff = getDaysBetween(latestStart, today);
          if (diff >= 0 && diff <= 90) {
            cycleDay = diff + 1;
          }
        }
      }

      const avgLen = insightsRes?.success
        ? insightsRes.data.cycleSummary.averageCycleLengthDays
        : null;

      let estimatedDaysUntilNext: number | null = null;
      let estimatedNextLabel: string | null = null;
      if (latestStart && avgLen && avgLen >= 18 && avgLen <= 60) {
        const estDate = new Date(latestStart);
        estDate.setDate(estDate.getDate() + Math.round(avgLen));
        const until = getDaysBetween(today, estDate);
        if (until >= -7 && until <= 60) {
          estimatedDaysUntilNext = until;
          estimatedNextLabel = `Est. ${formatShortDate(estDate)}`;
        }
      }

      const totalRecordedCycles = insightsRes?.success
        ? insightsRes.data.cycleSummary.totalRecordedCycles
        : records.length;
      const symptomEntriesThisMonth = insightsRes?.success
        ? insightsRes.data.symptomSummary.totalEntriesInMonth
        : 0;

      const { pct, label } = computeConsistency(
        totalRecordedCycles,
        symptomEntriesThisMonth,
        totalRecordedCycles >= 2
      );

      setSummary({
        loaded: true,
        cycleDay,
        latestStartLabel,
        averageCycleLengthDays: avgLen,
        estimatedDaysUntilNext,
        estimatedNextLabel,
        symptomEntriesThisMonth,
        totalRecordedCycles,
        consistencyPct: pct,
        consistencyLabel: label,
      });
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const togglePanel = (panel: Exclude<ActivePanel, null>) => {
    setActivePanel((prev) => (prev === panel ? null : panel));
  };

  const cards = [
    {
      key: "cycle" as const,
      label: "Cycle Overview",
      value: summary.cycleDay !== null ? `Day ${summary.cycleDay}` : "Start log",
      hint:
        summary.cycleDay !== null
          ? "From latest recorded start"
          : "Add your latest period",
      icon: (
        <CalendarDays
          className="h-5 w-5 text-[#9B2E62]"
          strokeWidth={2}
          aria-hidden="true"
        />
      ),
      badgeClass: "bg-[#F9DFE8] border-[#F0C8D7]",
    },
    {
      key: "next-period" as const,
      label: "Next Period",
      value:
        summary.estimatedDaysUntilNext !== null
          ? summary.estimatedDaysUntilNext > 0
            ? `in ${summary.estimatedDaysUntilNext} days`
            : summary.estimatedDaysUntilNext === 0
              ? "Est. today"
              : "Past estimate"
          : "Needs 2 cycles",
      hint: summary.estimatedNextLabel ?? "Click for details",
      icon: (
        <Droplet
          className="h-5 w-5 fill-[#C23B63] text-[#C23B63]"
          aria-hidden="true"
        />
      ),
      badgeClass: "bg-[#FADEE5] border-[#F1C6D1]",
    },
    {
      key: "tips" as const,
      label: "Health Insights",
      value: "3 new tips",
      hint: "This month",
      icon: (
        <BookOpen
          className="h-5 w-5 fill-[#A95736]/20 text-[#9B4828]"
          strokeWidth={2}
          aria-hidden="true"
        />
      ),
      badgeClass: "bg-[#F9E5D4] border-[#EED1BA]",
    },
    {
      key: "wellness" as const,
      label: "Wellness Score",
      value: `${summary.consistencyPct}%`,
      hint: summary.consistencyLabel,
      icon: (
        <HeartPulse
          className="h-5 w-5 fill-[#4E7A4B]/20 text-[#3F6A3E]"
          strokeWidth={2}
          aria-hidden="true"
        />
      ),
      badgeClass: "bg-[#E2ECE0] border-[#CBDAC7]",
    },
  ];

  const milestones = [
    {
      label: "Recorded at least 1 period in Cycle Calendar",
      done: summary.totalRecordedCycles >= 1,
    },
    {
      label: "Recorded 2+ periods (enables average cycle estimate)",
      done: summary.totalRecordedCycles >= 2,
    },
    {
      label: "Logged 1+ symptom check-in this month",
      done: summary.symptomEntriesThisMonth >= 1,
    },
    {
      label: "Logged 3+ symptom check-ins this month",
      done: summary.symptomEntriesThisMonth >= 3,
    },
  ];

  return (
    <section aria-label="FemTech quick summary" className="space-y-3.5">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const isActive = activePanel === card.key;
          return (
            <button
              key={card.key}
              type="button"
              aria-expanded={isActive}
              onClick={() => togglePanel(card.key)}
              className={`group flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border bg-[#FFFDFC] px-4 py-3.5 text-left shadow-[0_8px_20px_-16px_rgba(61,24,51,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_26px_-16px_rgba(61,24,51,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D3D] ${
                isActive
                  ? "border-[#8F3F5E] ring-2 ring-[#F2CFD9]"
                  : "border-[#EDE0DE] hover:border-[#D7B9BE]"
              }`}
            >
              <span
                className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border ${card.badgeClass}`}
              >
                {card.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-[#7A636C]">
                  {card.label}
                </p>
                <p className="font-display text-lg font-semibold leading-snug text-[#3D1833]">
                  {card.value}
                </p>
                <p className="truncate text-[11px] text-[#8B767E]">
                  {card.hint}
                </p>
              </div>
              <ChevronRight
                className={`h-4 w-4 shrink-0 text-[#6F4F5E] transition-transform ${
                  isActive
                    ? "rotate-90 text-[#3D1833]"
                    : "group-hover:translate-x-0.5 group-hover:text-[#3D1833]"
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      {/* Expandable Detail Panels */}
      {activePanel === "tips" && (
        <div
          role="region"
          aria-label="Three health tips for this month"
          className="space-y-4 rounded-[1.5rem] border border-[#EED1BA] bg-gradient-to-br from-[#FFFDFC] via-[#FDF5EE] to-[#FAF0EE] p-5 shadow-sm animate-pop-in sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9B4828]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                3 new tips{monthLabel ? ` · ${monthLabel}` : ""}
              </p>
              <h3 className="mt-1 font-display text-xl font-semibold text-[#3D1833]">
                Gentle wellness tips for this month
              </h3>
            </div>
            <button
              type="button"
              aria-label="Close tips"
              onClick={() => setActivePanel(null)}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#EDE0DE] bg-[#FFFDFC] text-[#5C4450] hover:bg-[#F7E0E4]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {MONTHLY_HEALTH_TIPS.map((tip) => (
              <div
                key={tip.id}
                className="space-y-1.5 rounded-2xl border border-[#F0DEC9] bg-[#FFFDFC] p-4"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9B4828]">
                  {tip.tag}
                </p>
                <h4 className="font-display text-base font-semibold text-[#3D1833]">
                  {tip.title}
                </h4>
                <p className="text-xs leading-relaxed text-[#5E4752]">
                  {tip.body}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <p className="text-[11px] text-[#7A636C]">
              General educational tips only — not personal medical advice.
            </p>
            <Link
              href="/femtech/hormones"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4A1D3D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#36132C]"
            >
              Explore Hormone Hub
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {activePanel === "cycle" && (
        <div
          role="region"
          aria-label="Cycle Overview details"
          className="flex flex-col gap-4 rounded-[1.5rem] border border-[#F0C8D7] bg-gradient-to-br from-[#FFFDFC] to-[#FBF0F4] p-5 shadow-sm animate-pop-in sm:flex-row sm:items-center sm:justify-between sm:p-6"
        >
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9B2E62]">
              Cycle Overview
            </p>
            <h3 className="font-display text-xl font-semibold text-[#3D1833]">
              {summary.cycleDay !== null
                ? `Day ${summary.cycleDay} since your latest period start`
                : "No cycle recorded yet"}
            </h3>
            <p className="max-w-xl text-xs leading-relaxed text-[#5E4752] sm:text-sm">
              {summary.latestStartLabel
                ? `Latest saved period start: ${summary.latestStartLabel}. Calendar day counts are informational and cannot confirm ovulation or a fertile window.`
                : "Record your period start and end dates in Cycle Calendar to see your own cycle day count here."}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/femtech/calendar"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4A1D3D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#36132C]"
            >
              Open Cycle Calendar
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              aria-label="Close panel"
              onClick={() => setActivePanel(null)}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#EDE0DE] bg-[#FFFDFC] text-[#5C4450] hover:bg-[#F7E0E4]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {activePanel === "next-period" && (
        <div
          role="region"
          aria-label="Next Period estimate details"
          className="flex flex-col gap-4 rounded-[1.5rem] border border-[#F1C6D1] bg-gradient-to-br from-[#FFFDFC] to-[#FCF0F3] p-5 shadow-sm animate-pop-in sm:flex-row sm:items-center sm:justify-between sm:p-6"
        >
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C23B63]">
              Next Period Estimate
            </p>
            <h3 className="font-display text-xl font-semibold text-[#3D1833]">
              {summary.estimatedNextLabel
                ? summary.estimatedNextLabel
                : "Add at least 2 cycles to calculate your own estimate"}
            </h3>
            <p className="max-w-xl text-xs leading-relaxed text-[#5E4752] sm:text-sm">
              {summary.averageCycleLengthDays
                ? `Calculated from your own average recorded cycle length (${Math.round(
                    summary.averageCycleLengthDays
                  )} days). Cycles naturally vary, so this is only a personal estimate.`
                : "FemTech never guesses or hardcodes a fixed date (like Jan 15). Log at least two periods in your Cycle Calendar to generate an estimate strictly from your own history."}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/femtech/calendar"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4A1D3D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#36132C]"
            >
              Log Period Dates
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              aria-label="Close panel"
              onClick={() => setActivePanel(null)}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#EDE0DE] bg-[#FFFDFC] text-[#5C4450] hover:bg-[#F7E0E4]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {activePanel === "wellness" && (
        <div
          role="region"
          aria-label="Wellness tracking consistency details"
          className="space-y-4 rounded-[1.5rem] border border-[#CBDAC7] bg-gradient-to-br from-[#FFFDFC] via-[#F2F7F0] to-[#E8F0E5] p-5 shadow-sm animate-pop-in sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3F6A3E]">
                Tracking Consistency · {summary.consistencyLabel}
              </p>
              <h3 className="font-display text-xl font-semibold text-[#3D1833]">
                {summary.consistencyPct}% —{" "}
                {summary.consistencyPct >= 80
                  ? "Great job staying connected with your notes!"
                  : "Every small note helps you spot your own patterns."}
              </h3>
            </div>
            <button
              type="button"
              aria-label="Close wellness panel"
              onClick={() => setActivePanel(null)}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#CBDAC7] bg-[#FFFDFC] text-[#3F6A3E] hover:bg-[#E2ECE0]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div
            role="progressbar"
            aria-label="Tracking consistency progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={summary.consistencyPct}
            className="h-3 w-full overflow-hidden rounded-full border border-[#CBDAC7] bg-[#FFFDFC]"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#5D8D5B] to-[#3F6A3E] transition-[width] duration-500"
              style={{ width: `${summary.consistencyPct}%` }}
            />
          </div>

          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {milestones.map((item) => (
              <li
                key={item.label}
                className="flex items-center gap-2 rounded-xl border border-[#D8E5D4] bg-[#FFFDFC]/90 px-3 py-2 text-xs text-[#3D1833]"
              >
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    item.done ? "text-[#3F6A3E]" : "text-[#C5D2C2]"
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <p className="text-[11px] text-[#5B6B5A]">
              Based strictly on your saved logs this month — not a medical
              health score.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/femtech/symptoms"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#CBDAC7] bg-[#FFFDFC] px-3.5 py-1.5 text-xs font-semibold text-[#3F6A3E] hover:bg-[#E2ECE0]"
              >
                Add Symptom Note
              </Link>
              <Link
                href="/femtech/insights"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#4A1D3D] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#36132C]"
              >
                View Monthly Insights
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
