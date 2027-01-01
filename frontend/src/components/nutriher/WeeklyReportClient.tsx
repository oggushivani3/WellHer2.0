"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CalendarDays, Download, FileBarChart2, Flame, Printer } from "lucide-react";
import {
  formatWeeklyReportCsv,
  type WeeklyNutritionReport,
} from "@/lib/nutriher/weekly-report";

export interface CalendarDayCell {
  date: string;
  dayNum: string;
  monthShort: string;
  calories: number;
  waterMl: number;
  entryCount: number;
  status: "empty" | "light" | "balanced";
}

export type TrackerTab = "daily" | "weekly" | "monthly";

interface WeeklyReportClientProps {
  report: WeeklyNutritionReport;
  calendarDays: CalendarDayCell[];
  isPreview?: boolean;
  view?: "all" | "weekly" | "monthly";
}

export function WeeklyReportClient({
  report,
  calendarDays,
  isPreview = false,
  view = "all",
}: WeeklyReportClientProps) {
  const activeDays30 = calendarDays.filter((d) => d.status !== "empty").length;
  const activeRows30 = calendarDays.filter((d) => d.entryCount > 0 || d.waterMl > 0);
  const divisor30 = activeRows30.length || 1;
  const avgCalories30 = Math.round(
    activeRows30.reduce((sum, d) => sum + d.calories, 0) / divisor30
  );
  const avgWater30 = Math.round(
    activeRows30.reduce((sum, d) => sum + d.waterMl, 0) / divisor30
  );
  const totalEntries30 = calendarDays.reduce((sum, d) => sum + d.entryCount, 0);
  const balancedDays30 = calendarDays.filter((d) => d.status === "balanced").length;
  const monthlyChartData = calendarDays.map((d) => ({
    label: `${d.monthShort} ${d.dayNum}`,
    calories: d.calories,
    waterMl: d.waterMl,
  }));

  const showWeekly = view === "all" || view === "weekly";
  const showMonthly = view === "all" || view === "monthly";

  const handleDownloadCsv = () => {
    const csv = formatWeeklyReportCsv(report);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `wellher-weekly-nutrition-${report.endDate || "preview"}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {showWeekly && (
        <>
          <section className="rounded-[2rem] border border-lavender-border bg-gradient-to-br from-lavender-soft/80 via-surface to-sage-soft/50 p-6 sm:p-8 shadow-soft space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-lavender-border px-3 py-1 text-xs font-semibold text-lavender-dark">
                  <FileBarChart2 className="h-3.5 w-3.5" />
                  Weekly Nutrition Report
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                  Your 7-day nourishment summary
                </h2>
                <p className="text-sm text-ink-muted">
                  {report.startDate} to {report.endDate} ·{" "}
                  {isPreview
                    ? "Preview mode — sign in to view your saved logs"
                    : "Calculated from your saved daily logs"}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 print:hidden">
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-2 min-h-[42px] rounded-full bg-berry text-white px-4 text-xs sm:text-sm font-semibold hover:bg-berry-dark cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  Download CSV
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 min-h-[42px] rounded-full border border-line-strong bg-surface text-ink px-4 text-xs sm:text-sm font-semibold hover:bg-cream-soft cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  Print report
                </button>
              </div>
            </div>
          </section>

          {/* Weekly KPI cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Days logged", val: `${report.daysLogged} / 7` },
              { label: "Avg calories", val: `${report.avgCalories} kcal` },
              { label: "Avg protein", val: `${report.avgProteinG} g` },
              { label: "Avg water", val: `${(report.avgWaterMl / 1000).toFixed(2)} L` },
            ].map((stat) => (
              <div key={stat.label} className="rounded-3xl border border-line bg-surface p-5 shadow-card">
                <p className="text-xs text-ink-soft font-medium">{stat.label}</p>
                <p className="font-display text-2xl font-semibold text-ink mt-1">{stat.val}</p>
              </div>
            ))}
          </div>

          {/* 7-Day Emoji Tracker */}
          <section className="rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  7-day gentle reflection tracker
                </h2>
                <p className="text-xs text-ink-muted">
                  Non-judgmental visual cues — not medical scores or diagnoses.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-berry-soft border border-berry-border px-3 py-1 text-xs font-semibold text-berry-dark">
                <Flame className="h-3.5 w-3.5" />
                Streak: {report.streak.currentStreak}d (Best {report.streak.longestStreak}d)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {report.days.map((day) => (
                <div
                  key={day.date}
                  title={day.tooltip}
                  className="rounded-2xl border border-line bg-cream/60 p-3 text-center space-y-1"
                >
                  <p className="text-[11px] font-semibold text-ink-muted">{day.shortLabel}</p>
                  <p className="text-2xl leading-tight" aria-label={day.tooltip}>
                    {day.emoji}
                  </p>
                  <p className="text-[10px] text-ink-soft">{day.calories} kcal</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 text-[11px] text-ink-muted pt-1">
              <span>🥦✨ Balanced logged day</span>
              <span>· 🥹🥣 Needs attention / light logging</span>
              <span>· 🍕🎉 Less nutrient-dense foods dominated</span>
              <span>· 🕵️‍♀️📭 No entries recorded</span>
            </div>
          </section>

          {/* Interactive Recharts Graphs (7-day) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-[2rem] border border-line bg-surface p-6 shadow-card space-y-3">
              <h2 className="font-display text-lg font-semibold text-ink">
                Calories trend (kcal)
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report.days}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0dde8" />
                    <XAxis dataKey="shortLabel" tick={{ fontSize: 11, fill: "#6c526e" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#6c526e" }} />
                    <Tooltip />
                    <Bar dataKey="calories" fill="#c45c92" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="rounded-[2rem] border border-line bg-surface p-6 shadow-card space-y-3">
              <h2 className="font-display text-lg font-semibold text-ink">
                Water intake trend (ml)
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report.days}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0dde8" />
                    <XAxis dataKey="shortLabel" tick={{ fontSize: 11, fill: "#6c526e" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#6c526e" }} />
                    <Tooltip />
                    <Bar dataKey="waterMl" fill="#5692d9" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          {/* Highlights */}
          <section className="rounded-[2rem] border border-line bg-surface p-6 shadow-card space-y-2.5">
            <h2 className="font-display text-lg font-semibold text-ink">
              Weekly highlights
            </h2>
            <ul className="space-y-1.5 text-sm text-ink-muted">
              {report.highlights.map((h) => (
                <li key={h}>• {h}</li>
              ))}
            </ul>
          </section>
        </>
      )}

      {showMonthly && (
        <>
          {view === "monthly" && (
            <section className="rounded-[2rem] border border-sage-border bg-gradient-to-br from-sage-soft/80 via-surface to-lavender-soft/45 p-6 sm:p-8 shadow-soft space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-sage-border px-3 py-1 text-xs font-semibold text-sage-dark">
                <CalendarDays className="h-3.5 w-3.5" />
                Monthly Nutrition View
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                Your 30-day consistency &amp; calendar
              </h2>
              <p className="text-sm text-ink-muted">
                {calendarDays[0]?.date} to {calendarDays[calendarDays.length - 1]?.date} ·{" "}
                {isPreview
                  ? "Preview mode — sign in to view your saved logs"
                  : `${balancedDays30} balanced day${balancedDays30 === 1 ? "" : "s"} in the last 30 days`}
              </p>
            </section>
          )}

          {view === "monthly" && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Active days", val: `${activeDays30} / 30` },
                { label: "Avg calories", val: `${avgCalories30} kcal` },
                { label: "Avg hydration", val: `${(avgWater30 / 1000).toFixed(2)} L` },
                { label: "Total meal entries", val: `${totalEntries30}` },
              ].map((stat) => (
                <div key={stat.label} className="rounded-3xl border border-line bg-surface p-5 shadow-card">
                  <p className="text-xs text-ink-soft font-medium">{stat.label}</p>
                  <p className="font-display text-2xl font-semibold text-ink mt-1">{stat.val}</p>
                </div>
              ))}
            </div>
          )}

          {/* 30-Day Streaks & History Calendar */}
          <section className="rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h2 className="font-display text-xl font-semibold text-ink flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 text-sage-dark" />
                  30-day streaks &amp; nutrition calendar
                </h2>
                <p className="text-xs text-ink-muted">
                  Hover any day to inspect saved calories, hydration, and entries.
                </p>
              </div>
              <span className="rounded-full bg-sage-soft border border-sage-border px-3 py-1 text-xs font-semibold text-sage-dark">
                {activeDays30} / 30 active days
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
              {calendarDays.map((cell) => {
                const tileStyle =
                  cell.status === "balanced"
                    ? "bg-sage-soft border-sage-border text-sage-dark"
                    : cell.status === "light"
                      ? "bg-peach-soft/80 border-peach-border text-peach-dark"
                      : "bg-cream/70 border-line text-ink-soft";

                return (
                  <div
                    key={cell.date}
                    title={`${cell.date}: ${cell.calories} kcal · ${(cell.waterMl / 1000).toFixed(2)} L · ${cell.entryCount} entries`}
                    className={`rounded-2xl border p-2 text-center space-y-0.5 transition-transform hover:scale-105 ${tileStyle}`}
                  >
                    <p className="text-[9px] font-medium uppercase opacity-75">
                      {cell.monthShort}
                    </p>
                    <p className="text-sm font-bold leading-none">{cell.dayNum}</p>
                    <p className="text-[9px] font-semibold">
                      {cell.status === "balanced"
                        ? "●"
                        : cell.status === "light"
                          ? "◐"
                          : "○"}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-sage-soft border border-sage-border" />
                Balanced day
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-peach-soft border border-peach-border" />
                Light / hydration logged
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-cream border border-line" />
                No entry yet
              </span>
            </div>
          </section>

          {view === "monthly" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="rounded-[2rem] border border-line bg-surface p-6 shadow-card space-y-3">
                <h2 className="font-display text-lg font-semibold text-ink">
                  30-day calories overview (kcal)
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0dde8" />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#6c526e" }} interval={4} />
                      <YAxis tick={{ fontSize: 11, fill: "#6c526e" }} />
                      <Tooltip />
                      <Bar dataKey="calories" fill="#347d69" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="rounded-[2rem] border border-line bg-surface p-6 shadow-card space-y-3">
                <h2 className="font-display text-lg font-semibold text-ink">
                  30-day hydration overview (ml)
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0dde8" />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#6c526e" }} interval={4} />
                      <YAxis tick={{ fontSize: 11, fill: "#6c526e" }} />
                      <Tooltip />
                      <Bar dataKey="waterMl" fill="#5692d9" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>
          )}
        </>
      )}
    </div>
  );
}
