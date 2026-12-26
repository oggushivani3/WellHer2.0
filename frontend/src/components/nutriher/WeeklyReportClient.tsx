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
import { Download, FileBarChart2, Flame, Printer } from "lucide-react";
import {
  formatWeeklyReportCsv,
  type WeeklyNutritionReport,
} from "@/lib/nutriher/weekly-report";

interface WeeklyReportClientProps {
  report: WeeklyNutritionReport;
  isPreview?: boolean;
}

export function WeeklyReportClient({
  report,
  isPreview = false,
}: WeeklyReportClientProps) {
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
      <section className="rounded-[2rem] border border-lavender-border bg-gradient-to-br from-lavender-soft/80 via-surface to-sage-soft/50 p-6 sm:p-8 shadow-soft space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-lavender-border px-3 py-1 text-xs font-semibold text-lavender-dark">
              <FileBarChart2 className="h-3.5 w-3.5" />
              Feature 10 · Weekly Nutrition Intelligence Report
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
              Your 7-day nourishment summary
            </h1>
            <p className="text-sm text-ink-muted">
              {report.startDate} to {report.endDate} ·{" "}
              {isPreview ? "Empty preview (log in to see real logs)" : "Calculated from your saved MongoDB logs"}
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

      {/* Interactive Recharts Graphs */}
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
    </div>
  );
}
