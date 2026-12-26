"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BarChart3,
  CalendarRange,
  CheckCircle2,
  Flame,
  Flower2,
  Loader2,
  Moon,
  SmilePlus,
  Wind,
} from "lucide-react";
import { MOOD_OPTIONS } from "@/lib/mentalwellbeing/constants";
import { formatDurationHours } from "@/lib/mentalwellbeing/analytics";
import { WellbeingCharts } from "@/components/mentalwellbeing/WellbeingCharts";
import { EmptyState } from "@/components/mentalwellbeing/EmptyState";
import { SafetyBanner } from "@/components/mentalwellbeing/SafetyBanner";
import type { MentalWellbeingInsightsData } from "@/types/mentalWellbeing";

interface WellnessInsightsProps {
  initialData: MentalWellbeingInsightsData;
  dbConfigured: boolean;
}

export function WellnessInsights({
  initialData,
  dbConfigured,
}: WellnessInsightsProps) {
  const [data, setData] = useState<MentalWellbeingInsightsData>(initialData);
  const [customFrom, setCustomFrom] = useState(initialData.fromDateKey);
  const [customTo, setCustomTo] = useState(initialData.toDateKey);
  const [showCustom, setShowCustom] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRange = async (
    range: "7d" | "30d" | "custom",
    from?: string,
    to?: string
  ) => {
    setError(null);
    if (!dbConfigured) return;

    setLoading(true);
    try {
      const params = new URLSearchParams({ range });
      if (range === "custom" && from && to) {
        params.set("from", from);
        params.set("to", to);
      }

      const response = await fetch(
        `/api/mentalwellbeing/insights?${params.toString()}`
      );
      const payload = (await response.json()) as {
        success: boolean;
        data?: MentalWellbeingInsightsData;
        message?: string;
      };

      if (!response.ok || !payload.success || !payload.data) {
        setError(payload.message ?? "Unable to load insights for this range.");
        return;
      }

      setData(payload.data);
    } catch {
      setError("Network error while updating analytics.");
    } finally {
      setLoading(false);
    }
  };

  const handleApplyCustom = (event: React.FormEvent) => {
    event.preventDefault();
    if (!customFrom || !customTo) {
      setError("Choose both a start and end date.");
      return;
    }
    if (customFrom > customTo) {
      setError("Start date cannot be after end date.");
      return;
    }
    void fetchRange("custom", customFrom, customTo);
  };

  const dominantMoodMeta = data.moodSummary.dominantMood
    ? MOOD_OPTIONS.find((item) => item.value === data.moodSummary.dominantMood)
    : null;

  return (
    <div className="space-y-6">
      {/* Header + Date filters */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E2D2EE] bg-white/90 px-3 py-1 text-xs font-medium text-[#6B4A87]">
            <BarChart3
              className="h-3.5 w-3.5 text-[#9B65B2]"
              aria-hidden="true"
            />
            Personalised Wellness Insights
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#3E2245]">
            Your Wellbeing Trends
          </h1>
          <p className="text-sm text-[#6E5673] max-w-2xl leading-relaxed">
            Real summaries across mood, stress, sleep, energy, and Mindful
            Moments practices—calculated strictly from your saved entries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-[#ECD6E3] bg-white p-1">
            <button
              type="button"
              onClick={() => {
                setShowCustom(false);
                void fetchRange("7d");
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                data.range === "7d" && !showCustom
                  ? "bg-[#9E6BB8] text-white"
                  : "text-[#63436D] hover:bg-[#FCEFF5]"
              }`}
            >
              Last 7 Days
            </button>
            <button
              type="button"
              onClick={() => {
                setShowCustom(false);
                void fetchRange("30d");
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                data.range === "30d" && !showCustom
                  ? "bg-[#9E6BB8] text-white"
                  : "text-[#63436D] hover:bg-[#FCEFF5]"
              }`}
            >
              Last 30 Days
            </button>
            <button
              type="button"
              onClick={() => setShowCustom((prev) => !prev)}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                data.range === "custom" || showCustom
                  ? "bg-[#9E6BB8] text-white"
                  : "text-[#63436D] hover:bg-[#FCEFF5]"
              }`}
            >
              <CalendarRange className="h-3.5 w-3.5" aria-hidden="true" />
              Custom
            </button>
          </div>

          <Link
            href="/mentalwellbeing"
            className="rounded-full border border-[#E6D0DF] bg-white px-4 py-1.5 text-xs font-semibold text-[#5A3463] hover:bg-[#FCEFF5] transition-colors"
          >
            Back to Hub
          </Link>
        </div>
      </div>

      {/* Custom Date Range Form */}
      {showCustom && (
        <form
          onSubmit={handleApplyCustom}
          className="rounded-2xl border border-[#E6CFE3] bg-white/95 p-4 flex flex-wrap items-end gap-3 shadow-sm"
        >
          <label className="space-y-1">
            <span className="block text-[11px] font-semibold text-[#5E3868]">
              From
            </span>
            <input
              type="date"
              max={data.todayKey}
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="rounded-xl border border-[#E4CEE0] bg-[#FFFAFC] px-3 py-1.5 text-xs text-[#3E2245]"
            />
          </label>
          <label className="space-y-1">
            <span className="block text-[11px] font-semibold text-[#5E3868]">
              To
            </span>
            <input
              type="date"
              max={data.todayKey}
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
              className="rounded-xl border border-[#E4CEE0] bg-[#FFFAFC] px-3 py-1.5 text-xs text-[#3E2245]"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-[#9E6BB8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8654A0] cursor-pointer disabled:opacity-60"
          >
            Apply Range
          </button>
          <span className="text-[11px] text-[#84698B] ml-auto">
            Showing {data.fromDateKey} to {data.toDateKey}
          </span>
        </form>
      )}

      {loading && (
        <div className="flex items-center gap-2 text-xs font-medium text-[#7A538C]">
          <Loader2 className="h-4 w-4 animate-spin" />
          Updating analytics...
        </div>
      )}

      {error && (
        <p className="rounded-2xl border border-[#F1C3D1] bg-[#FDF0F4] px-4 py-2.5 text-xs text-[#942E50]">
          {error}
        </p>
      )}

      {!dbConfigured && (
        <div
          role="status"
          className="rounded-2xl border border-[#EFE0CC] bg-[#FFF9F2] px-4 py-3 text-xs text-[#735538]"
        >
          Database is not configured yet. Add{" "}
          <code className="font-mono">MONGODB_URI</code> to{" "}
          <code className="font-mono">frontend/.env.local</code> to view live
          analytics from saved records.
        </div>
      )}

      {/* Real-Data Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="rounded-[1.5rem] border border-[#EFD6C4] bg-[#FFF7F0] p-4">
          <p className="text-xs font-semibold text-[#8E5933] flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            Check-In Streak
          </p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#3E2245]">
            {data.streakDays} day{data.streakDays === 1 ? "" : "s"}
          </p>
          <p className="text-[11px] text-[#8A6D57] mt-0.5">
            Consecutive HERMind days
          </p>
        </div>

        <div className="rounded-[1.5rem] border border-[#EFD6E3] bg-white/95 p-4">
          <p className="text-xs font-semibold text-[#7A5D85] flex items-center gap-1.5">
            <SmilePlus className="h-3.5 w-3.5 text-[#9E65B2]" />
            Mood Pattern
          </p>
          <p className="mt-1.5 font-display text-xl font-semibold text-[#3E2245]">
            {dominantMoodMeta
              ? `${dominantMoodMeta.emoji} ${dominantMoodMeta.label}`
              : "—"}
          </p>
          <p className="text-[11px] text-[#84698B] mt-0.5">
            {data.moodSummary.totalCheckIns > 0
              ? `${data.moodSummary.totalCheckIns} check-in(s) · Avg ${data.moodSummary.averageMoodScore}/5`
              : "No check-ins in range"}
          </p>
        </div>

        <div className="rounded-[1.5rem] border border-[#E5D5EE] bg-white/95 p-4">
          <p className="text-xs font-semibold text-[#7A5D85] flex items-center gap-1.5">
            <Moon className="h-3.5 w-3.5 text-[#8768AD]" />
            Sleep Summary
          </p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#3E2245]">
            {data.sleepSummary.averageDurationMinutes !== null
              ? formatDurationHours(data.sleepSummary.averageDurationMinutes)
              : "—"}
          </p>
          <p className="text-[11px] text-[#84698B] mt-0.5">
            {data.sleepSummary.averageQualityScore !== null
              ? `Avg quality ${data.sleepSummary.averageQualityScore}% (${data.sleepSummary.totalLogs} logs)`
              : "No sleep logs in range"}
          </p>
        </div>

        <div className="rounded-[1.5rem] border border-[#F0D3E1] bg-white/95 p-4">
          <p className="text-xs font-semibold text-[#7A5D85] flex items-center gap-1.5">
            <Wind className="h-3.5 w-3.5 text-[#C45D8B]" />
            Stress Trend
          </p>
          <p className="mt-1.5 font-display text-2xl font-semibold capitalize text-[#3E2245]">
            {data.stressSummary.dominantLevel ?? "—"}
          </p>
          <p className="text-[11px] text-[#84698B] mt-0.5">
            {data.stressSummary.totalLogs > 0
              ? `${data.stressSummary.totalLogs} log(s) · Avg ${data.stressSummary.averageScore}/3`
              : "No stress logs in range"}
          </p>
        </div>

        <div className="rounded-[1.5rem] border border-[#E5D5EE] bg-gradient-to-br from-[#F9F2FC] to-[#FDF1F7] p-4">
          <p className="text-xs font-semibold text-[#7A5D85] flex items-center gap-1.5">
            <Flower2 className="h-3.5 w-3.5 text-[#C16592]" />
            Mindful Practices
          </p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#3E2245]">
            {data.practiceSummary.totalSessions}
          </p>
          <p className="text-[11px] text-[#84698B] mt-0.5">
            {data.practiceSummary.totalMinutes} total minutes
          </p>
        </div>
      </div>

      {/* Recharts Visualizations */}
      <WellbeingCharts trendSeries={data.trendSeries} range={data.range} />

      {/* Frequently Completed Practices & Recent Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-5 rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#3E2245]">
            Frequently Completed Practices
          </h2>

          {data.practiceSummary.topPractices.length === 0 ? (
            <EmptyState
              icon={<Flower2 className="h-5 w-5" />}
              title="No completed practices in this range"
              description="Complete a yoga pose, meditation, or breathing session in Mindful Moments."
              actionLabel="Open Mindful Moments"
              actionHref="/mentalwellbeing/practices"
            />
          ) : (
            <ul className="space-y-2.5">
              {data.practiceSummary.topPractices.map((item) => (
                <li
                  key={item.practiceKey}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#F2E2EC] bg-[#FFFAFC] px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#3E2245] truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] capitalize text-[#84698B]">
                      {item.category} &middot; {item.totalMinutes} min total
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#F5EAF9] border border-[#E2CEF0] px-2.5 py-0.5 text-xs font-semibold text-[#643E80]">
                    {item.count}&times;
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="lg:col-span-7 rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#3E2245]">
            Practice Completion History
          </h2>

          {data.practiceSummary.recentSessions.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="h-5 w-5" />}
              title="Practice history is empty for this period"
              description="Every logged yoga, breathing, or meditation session appears here with its duration and date."
            />
          ) : (
            <ul className="space-y-2">
              {data.practiceSummary.recentSessions.map((session) => (
                <li
                  key={session.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F2E2EC] bg-[#FFFAFC] px-4 py-2.5 text-xs"
                >
                  <span className="inline-flex items-center gap-2 font-medium text-[#3E2245]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#528A68]" />
                    {session.title}
                  </span>
                  <span className="text-[#84698B] capitalize">
                    {session.category} &middot; {session.durationMinutes} min
                    &middot;{" "}
                    {new Date(session.completedAt).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <SafetyBanner compact />
    </div>
  );
}
