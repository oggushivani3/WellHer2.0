"use client";

import { useState } from "react";
import {
  CalendarDays,
  Droplets,
  FileBarChart2,
  Info,
  Minus,
  Plus,
  Save,
} from "lucide-react";
import type { DailyTrackerBundle, NutritionTargets } from "@/types/nutrition";
import { safePercentage } from "@/lib/nutritech/calculations";
import { formatDateKeyLabel } from "@/lib/nutritech/dates";
import type { WeeklyNutritionReport } from "@/lib/nutriher/weekly-report";
import {
  WeeklyReportClient,
  type CalendarDayCell,
  type TrackerTab,
} from "@/components/nutriher/WeeklyReportClient";

interface DailyTrackerClientProps {
  initialBundle: DailyTrackerBundle;
  report?: WeeklyNutritionReport;
  calendarDays?: CalendarDayCell[];
  initialTab?: TrackerTab;
  isPreview?: boolean;
}

const TRACKER_TABS: ReadonlyArray<{
  id: TrackerTab;
  label: string;
  icon: typeof Droplets;
}> = [
  { id: "daily", label: "Daily Tracker", icon: Droplets },
  { id: "weekly", label: "Weekly", icon: FileBarChart2 },
  { id: "monthly", label: "Monthly", icon: CalendarDays },
];

export function DailyTrackerClient({
  initialBundle,
  report,
  calendarDays = [],
  initialTab = "daily",
  isPreview = false,
}: DailyTrackerClientProps) {
  const [activeTab, setActiveTab] = useState<TrackerTab>(initialTab);
  const [summary, setSummary] = useState(initialBundle.summary);
  const [targets, setTargets] = useState<NutritionTargets>(initialBundle.targets);
  const [customWater, setCustomWater] = useState(String(initialBundle.summary.waterMl));
  const [savingTargets, setSavingTargets] = useState(false);
  const [savingWater, setSavingWater] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSelectTab = (tab: TrackerTab) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (tab === "daily") url.searchParams.delete("tab");
      else url.searchParams.set("tab", tab);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const waterPct = safePercentage(summary.waterMl, targets.dailyWaterTargetMl);

  const updateWater = async (payload: { deltaMl?: number; waterMl?: number }) => {
    setSavingWater(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch("/api/nutritech/water", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: summary.date, ...payload }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setError(json.message ?? "Could not update water intake.");
        return;
      }
      setSummary(json.data.summary);
      setCustomWater(String(json.data.summary.waterMl));
      setMessage("Hydration log saved.");
    } catch {
      setError("Network error while updating hydration.");
    } finally {
      setSavingWater(false);
    }
  };

  const handleSaveTargets = async (event: React.FormEvent) => {
    event.preventDefault();
    setSavingTargets(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch("/api/nutritech/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(targets),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        setError(json.message ?? "Could not save your targets.");
        return;
      }
      setTargets({
        dailyCalorieTarget: json.data.profile.dailyCalorieTarget,
        dailyProteinTargetG: json.data.profile.dailyProteinTargetG,
        dailyCarbsTargetG: json.data.profile.dailyCarbsTargetG,
        dailyFatTargetG: json.data.profile.dailyFatTargetG,
        dailyFiberTargetG: json.data.profile.dailyFiberTargetG,
        dailyWaterTargetMl: json.data.profile.dailyWaterTargetMl,
      });
      setMessage("Daily nutrition starting guides saved to your profile.");
    } catch {
      setError("Network error while saving targets.");
    } finally {
      setSavingTargets(false);
    }
  };

  const microRows = [
    { label: "Iron", value: `${summary.ironMg} mg` },
    { label: "Calcium", value: `${summary.calciumMg} mg` },
    { label: "Sodium", value: `${summary.sodiumMg} mg` },
    { label: "Sugar", value: `${summary.sugarG} g` },
  ];

  return (
    <div className="space-y-6">
      {/* Unified Header + Daily / Weekly / Monthly Switcher */}
      <section className="rounded-[2rem] border border-sage-border/80 bg-gradient-to-br from-sage-soft/60 via-surface to-lavender-soft/45 p-6 sm:p-8 shadow-card space-y-5">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sage-dark">
            Nutrition Tracker · {formatDateKeyLabel(summary.date)}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
            Track daily, weekly &amp; monthly
          </h1>
          <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
            One unified place for your hydration logs, personal nutrition guides,
            7-day trend charts, downloadable reports, and 30-day calendar.
          </p>
        </div>

        {/* Distinct view tabs on top */}
        <div
          role="tablist"
          aria-label="Nutrition Tracker views"
          className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-line bg-surface/90 p-1.5 shadow-xs"
        >
          {TRACKER_TABS.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleSelectTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  selected
                    ? "bg-sage text-white shadow-sm"
                    : "text-ink-muted hover:bg-sage-soft/60 hover:text-ink"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {activeTab === "daily" && (
        <>
      {message && (
        <p className="text-sm font-medium text-sage-dark bg-sage-soft border border-sage-border rounded-2xl px-4 py-3">
          {message}
        </p>
      )}
      {error && (
        <p className="text-sm font-medium text-berry-dark bg-berry-soft border border-berry-border rounded-2xl px-4 py-3">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Hydration Panel */}
        <section className="lg:col-span-6 rounded-[2rem] border border-sky-border/80 bg-gradient-to-b from-sky-soft/60 to-surface p-6 sm:p-7 shadow-card space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sky">
                Water Intake
              </p>
              <h2 className="font-display text-2xl font-semibold text-ink mt-0.5">
                {summary.waterMl} / {targets.dailyWaterTargetMl} ml
              </h2>
            </div>
            <span className="rounded-full bg-surface border border-sky-border px-3 py-1 text-xs font-semibold text-sky">
              {waterPct}%
            </span>
          </div>

          <div className="h-3 w-full rounded-full bg-surface border border-sky-border/60 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6ea8ea] to-sky transition-all duration-500"
              style={{ width: `${Math.min(100, waterPct)}%` }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={savingWater || summary.waterMl <= 0}
              onClick={() => void updateWater({ deltaMl: -250 })}
              className="inline-flex items-center gap-1 min-h-[44px] rounded-full border border-line-strong bg-surface px-4 text-sm font-medium cursor-pointer disabled:opacity-50"
            >
              <Minus className="h-4 w-4" /> 250 ml
            </button>
            <button
              type="button"
              disabled={savingWater}
              onClick={() => void updateWater({ deltaMl: 250 })}
              className="inline-flex items-center gap-1 min-h-[44px] rounded-full bg-sky text-white px-4 text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              <Plus className="h-4 w-4" /> 250 ml
            </button>
            <button
              type="button"
              disabled={savingWater}
              onClick={() => void updateWater({ deltaMl: 500 })}
              className="inline-flex items-center gap-1 min-h-[44px] rounded-full bg-sky-soft border border-sky-border text-sky px-4 text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              <Droplets className="h-4 w-4" /> +500 ml
            </button>
          </div>

          <div className="pt-2 border-t border-line flex items-end gap-2.5">
            <label className="flex-1 space-y-1 text-xs font-medium text-ink">
              Set exact total (ml)
              <input
                type="number"
                min="0"
                max="8000"
                step="50"
                value={customWater}
                onChange={(e) => setCustomWater(e.target.value)}
                className="w-full min-h-[44px] rounded-2xl border border-line-strong bg-surface px-3 text-base sm:text-sm"
              />
            </label>
            <button
              type="button"
              disabled={savingWater}
              onClick={() => void updateWater({ waterMl: Number(customWater) || 0 })}
              className="min-h-[44px] rounded-full bg-berry text-white px-5 text-sm font-semibold hover:bg-berry-dark cursor-pointer disabled:opacity-50"
            >
              Save
            </button>
          </div>

          {/* Micronutrients snapshot */}
          <div className="pt-3 border-t border-line space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-soft">
              Logged micronutrients today
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {microRows.map((m) => (
                <div
                  key={m.label}
                  className="rounded-2xl border border-line bg-surface p-3 text-center"
                >
                  <p className="text-[11px] text-ink-soft">{m.label}</p>
                  <p className="text-sm font-semibold text-ink mt-0.5">{m.value}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Editable Targets Form */}
        <section className="lg:col-span-6 rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card">
          <form onSubmit={handleSaveTargets} className="space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sage-dark">
                Personal Starting Guides
              </p>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Daily nutrition targets
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {(
                [
                  ["dailyCalorieTarget", "Calories (kcal)", 800, 6000],
                  ["dailyProteinTargetG", "Protein (g)", 10, 300],
                  ["dailyCarbsTargetG", "Carbs (g)", 20, 800],
                  ["dailyFatTargetG", "Fat (g)", 10, 250],
                  ["dailyFiberTargetG", "Fiber (g)", 5, 120],
                  ["dailyWaterTargetMl", "Water (ml)", 500, 6000],
                ] as const
              ).map(([field, label, min, max]) => (
                <label key={field} className="space-y-1 text-xs font-medium text-ink">
                  {label}
                  <input
                    type="number"
                    min={min}
                    max={max}
                    required
                    value={targets[field]}
                    onChange={(e) =>
                      setTargets((prev) => ({
                        ...prev,
                        [field]: Number(e.target.value),
                      }))
                    }
                    className="w-full min-h-[44px] rounded-2xl border border-line-strong bg-cream/50 px-3 text-base sm:text-sm focus:outline-none focus:border-sage"
                  />
                </label>
              ))}
            </div>

            <button
              type="submit"
              disabled={savingTargets}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] rounded-full bg-sage text-white text-sm font-semibold hover:bg-sage-dark transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {savingTargets ? "Saving targets..." : "Save daily guides"}
            </button>

            <p className="flex items-start gap-2 text-xs text-ink-soft leading-relaxed pt-1">
              <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-sage-dark" />
              <span>
                Personalize life-stage, trimester, and guardian guidance anytime
                inside Life-Stage Care.
              </span>
            </p>
          </form>
        </section>
      </div>
        </>
      )}

      {activeTab === "weekly" && report && (
        <WeeklyReportClient
          report={report}
          calendarDays={calendarDays}
          isPreview={isPreview}
          view="weekly"
        />
      )}

      {activeTab === "monthly" && report && (
        <WeeklyReportClient
          report={report}
          calendarDays={calendarDays}
          isPreview={isPreview}
          view="monthly"
        />
      )}
    </div>
  );
}
