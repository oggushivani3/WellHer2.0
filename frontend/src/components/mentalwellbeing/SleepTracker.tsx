"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Clock,
  Lightbulb,
  Loader2,
  Moon,
  Pencil,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  buildDateRangeKeys,
  computeSleepDurationMinutes,
  formatDurationHours,
  formatShortDateLabel,
  summarizeSleepRecords,
} from "@/lib/mentalwellbeing/analytics";
import { EmptyState } from "@/components/mentalwellbeing/EmptyState";
import { SafetyBanner } from "@/components/mentalwellbeing/SafetyBanner";
import type { SleepRecord } from "@/types/mentalWellbeing";

interface SleepTrackerProps {
  initialRecords: SleepRecord[];
  todayKey: string;
  dbConfigured: boolean;
}

const SLEEP_HYGIENE_TIPS = [
  "Keep a consistent wind-down cue—like dimming bright screens 30 minutes before bed.",
  "Aim for a cool, quiet, comfortable sleeping space whenever possible.",
  "Try gentle evening stretching (like Viparita Karani or Savasana) or slow 4-4-6 breathing.",
  "Notice how daytime caffeine or late heavy meals affect your rest quality over time.",
] as const;

export function SleepTracker({
  initialRecords,
  todayKey,
  dbConfigured,
}: SleepTrackerProps) {
  const [records, setRecords] = useState<SleepRecord[]>(initialRecords);
  const existingToday =
    initialRecords.find((item) => item.dateKey === todayKey) ?? null;

  const [dateKey, setDateKey] = useState(todayKey);
  const [bedtime, setBedtime] = useState(existingToday?.bedtime ?? "22:30");
  const [wakeTime, setWakeTime] = useState(existingToday?.wakeTime ?? "06:45");
  const [durationMinutes, setDurationMinutes] = useState<number>(
    existingToday?.durationMinutes ??
      computeSleepDurationMinutes("22:30", "06:45")
  );
  const [manualDuration, setManualDuration] = useState(false);
  const [qualityScore, setQualityScore] = useState<number>(
    existingToday?.qualityScore ?? 78
  );
  const [notes, setNotes] = useState(existingToday?.notes ?? "");

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [chartRange, setChartRange] = useState<7 | 30>(7);

  const byDate = useMemo(() => {
    const map = new Map<string, SleepRecord>();
    for (const item of records) {
      map.set(item.dateKey, item);
    }
    return map;
  }, [records]);

  const existingForDate = byDate.get(dateKey) ?? null;
  const summary = useMemo(() => summarizeSleepRecords(records), [records]);
  const latest = records[0] ?? null;

  const loadDateIntoForm = (targetDate: string) => {
    setDateKey(targetDate);
    setStatusMessage(null);
    const match = byDate.get(targetDate);
    if (match) {
      setBedtime(match.bedtime);
      setWakeTime(match.wakeTime);
      setDurationMinutes(match.durationMinutes);
      setManualDuration(false);
      setQualityScore(match.qualityScore);
      setNotes(match.notes);
    } else {
      setBedtime("22:30");
      setWakeTime("06:45");
      setDurationMinutes(computeSleepDurationMinutes("22:30", "06:45"));
      setManualDuration(false);
      setQualityScore(75);
      setNotes("");
    }
  };

  const handleTimeChange = (nextBed: string, nextWake: string) => {
    setBedtime(nextBed);
    setWakeTime(nextWake);
    if (!manualDuration) {
      setDurationMinutes(computeSleepDurationMinutes(nextBed, nextWake));
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatusMessage(null);
    setSaving(true);

    try {
      const response = await fetch("/api/mentalwellbeing/sleep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dateKey,
          bedtime,
          wakeTime,
          durationMinutes,
          qualityScore,
          notes,
        }),
      });

      const payload = (await response.json()) as {
        success: boolean;
        data?: SleepRecord;
        message?: string;
      };

      if (!response.ok || !payload.success || !payload.data) {
        setStatusMessage({
          type: "error",
          text: payload.message ?? "Unable to save sleep record.",
        });
        return;
      }

      const saved = payload.data;
      setRecords((prev) => {
        const filtered = prev.filter((item) => item.dateKey !== saved.dateKey);
        return [saved, ...filtered].sort((a, b) =>
          b.dateKey.localeCompare(a.dateKey)
        );
      });
      setStatusMessage({
        type: "success",
        text: existingForDate
          ? `Updated sleep log for ${saved.dateKey}.`
          : `Saved sleep log for ${saved.dateKey}.`,
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network error while saving your sleep record.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setStatusMessage(null);
    try {
      const response = await fetch(`/api/mentalwellbeing/sleep/${id}`, {
        method: "DELETE",
      });
      const payload = (await response.json()) as {
        success: boolean;
        message?: string;
      };
      if (!response.ok || !payload.success) {
        setStatusMessage({
          type: "error",
          text: payload.message ?? "Unable to delete sleep record.",
        });
        return;
      }
      setRecords((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      setStatusMessage({ type: "success", text: "Sleep record deleted." });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network error while deleting record.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const chartData = useMemo(() => {
    const keys = buildDateRangeKeys(todayKey, chartRange);
    return keys
      .filter((key) => byDate.has(key))
      .map((key) => {
        const rec = byDate.get(key)!;
        return {
          dateKey: key,
          label: chartRange === 7 ? formatShortDateLabel(key) : key.slice(5),
          hours: Number((rec.durationMinutes / 60).toFixed(1)),
          quality: rec.qualityScore,
        };
      });
  }, [byDate, chartRange, todayKey]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E2D2EE] bg-white/90 px-3 py-1 text-xs font-medium text-[#6B4A87]">
            <Moon className="h-3.5 w-3.5 text-[#8866AD]" aria-hidden="true" />
            Sleep &amp; Stress Wellness Monitor &middot; Sleep
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#3E2245]">
            Sleep Wellness Tracker
          </h1>
          <p className="text-sm text-[#6E5673] max-w-2xl leading-relaxed">
            Log your bedtime, wake-up time, duration, and perceived rest quality
            to build steadier evening habits.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/mentalwellbeing/stress"
            className="rounded-full border border-[#DFC7DE] bg-[#FAF2FA] px-4 py-1.5 text-xs font-semibold text-[#643C70] hover:bg-[#F3E2F4] transition-colors"
          >
            Open Stress Monitor
          </Link>
          <Link
            href="/mentalwellbeing"
            className="rounded-full border border-[#E6D0DF] bg-white px-4 py-1.5 text-xs font-semibold text-[#5A3463] hover:bg-[#FCEFF5] transition-colors"
          >
            Back to Hub
          </Link>
        </div>
      </div>

      {!dbConfigured && (
        <div
          role="status"
          className="rounded-2xl border border-[#EFE0CC] bg-[#FFF9F2] px-4 py-3 text-xs text-[#735538]"
        >
          Database is not configured yet. Add{" "}
          <code className="font-mono">MONGODB_URI</code> to{" "}
          <code className="font-mono">frontend/.env.local</code> to persist
          sleep records.
        </div>
      )}

      {/* Top metric cards: Sleep Duration Card, Sleep Quality Card, Summary Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-[1.5rem] border border-[#E5D5EE] bg-white/95 p-5 shadow-[0_10px_24px_-18px_rgba(75,42,82,0.18)]">
          <p className="text-xs font-semibold text-[#7A5D85] flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#8B68B0]" aria-hidden="true" />
            Latest Sleep Duration
          </p>
          <p className="mt-2 font-display text-3xl font-semibold text-[#3E2245]">
            {latest ? formatDurationHours(latest.durationMinutes) : "—"}
          </p>
          <p className="mt-1 text-xs text-[#84698B]">
            {latest
              ? `${latest.bedtime} → ${latest.wakeTime} (${latest.dateKey})`
              : "Log last night's rest below"}
          </p>
        </div>

        <div className="rounded-[1.5rem] border border-[#EFD6E3] bg-white/95 p-5 shadow-[0_10px_24px_-18px_rgba(75,42,82,0.18)]">
          <p className="text-xs font-semibold text-[#7A5D85] flex items-center gap-1.5">
            <Moon className="h-3.5 w-3.5 text-[#C16B96]" aria-hidden="true" />
            Latest Sleep Quality
          </p>
          <p className="mt-2 font-display text-3xl font-semibold text-[#3E2245]">
            {latest ? `${latest.qualityScore}%` : "—"}
          </p>
          <p className="mt-1 text-xs text-[#84698B]">
            {latest
              ? latest.qualityScore >= 75
                ? "Restful self-rating"
                : latest.qualityScore >= 50
                  ? "Moderate self-rating"
                  : "Light / restless self-rating"
              : "No ratings logged yet"}
          </p>
        </div>

        <div className="rounded-[1.5rem] border border-[#E5D5EE] bg-gradient-to-br from-[#F9F2FC] to-[#FDF2F8] p-5 shadow-[0_10px_24px_-18px_rgba(75,42,82,0.18)]">
          <p className="text-xs font-semibold text-[#7A5D85] flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#9864B0]" aria-hidden="true" />
            Sleep Summary ({summary.totalLogs} log
            {summary.totalLogs === 1 ? "" : "s"})
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-[#3E2245]">
            {summary.averageDurationMinutes !== null
              ? `${formatDurationHours(summary.averageDurationMinutes)} avg`
              : "—"}
          </p>
          <p className="mt-1 text-xs text-[#84698B]">
            {summary.averageQualityScore !== null
              ? `Average rest quality: ${summary.averageQualityScore}%`
              : "Averages appear once you save records"}
          </p>
        </div>
      </div>

      {/* Log Form + Visual & Hygiene Tips */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-7 rounded-[1.75rem] border border-[#E7D5EE] bg-white/95 p-5 sm:p-7 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F2E3F0] pb-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#3E2245]">
                {existingForDate
                  ? `Edit Sleep Record (${dateKey})`
                  : "Log Daily Sleep"}
              </h2>
              <p className="text-xs text-[#7E6484] mt-0.5">
                Duration calculates automatically from bedtime &amp; wake time
                (or adjust manually).
              </p>
            </div>
            <input
              type="date"
              max={todayKey}
              value={dateKey}
              onChange={(e) => loadDateIntoForm(e.target.value)}
              aria-label="Sleep log date"
              className="rounded-xl border border-[#E5CFE0] bg-[#FFFAFC] px-3 py-1.5 text-xs text-[#3E2245] focus:border-[#B678C4] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#3E2245]">
                Bedtime
              </span>
              <input
                type="time"
                value={bedtime}
                onChange={(e) => handleTimeChange(e.target.value, wakeTime)}
                required
                className="w-full rounded-xl border border-[#E5CFE0] bg-[#FFFAFC] px-3 py-2 text-sm text-[#3E2245] focus:border-[#9E6BB8] focus:outline-none"
              />
            </label>

            <label className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#3E2245]">
                Wake-up Time
              </span>
              <input
                type="time"
                value={wakeTime}
                onChange={(e) => handleTimeChange(bedtime, e.target.value)}
                required
                className="w-full rounded-xl border border-[#E5CFE0] bg-[#FFFAFC] px-3 py-2 text-sm text-[#3E2245] focus:border-[#9E6BB8] focus:outline-none"
              />
            </label>

            <label className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#3E2245]">
                Duration (minutes)
              </span>
              <input
                type="number"
                min={30}
                max={1080}
                value={durationMinutes}
                onChange={(e) => {
                  setManualDuration(true);
                  setDurationMinutes(Number(e.target.value));
                }}
                required
                className="w-full rounded-xl border border-[#E5CFE0] bg-[#FFFAFC] px-3 py-2 text-sm text-[#3E2245] focus:border-[#9E6BB8] focus:outline-none"
              />
              <span className="block text-[11px] text-[#84698B]">
                Equals {formatDurationHours(durationMinutes)}
              </span>
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="mw-sleep-quality"
                className="text-sm font-semibold text-[#3E2245]"
              >
                Sleep Quality Rating
              </label>
              <span className="rounded-full bg-[#F5EAF9] border border-[#E2CEF0] px-3 py-0.5 text-xs font-semibold text-[#5E387B]">
                {qualityScore}%
              </span>
            </div>
            <input
              id="mw-sleep-quality"
              type="range"
              min={1}
              max={100}
              value={qualityScore}
              onChange={(e) => setQualityScore(Number(e.target.value))}
              className="w-full accent-[#8E6AB6] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#8B6D90]">
              <span>Restless (1%)</span>
              <span>Okay (50%)</span>
              <span>Deep &amp; Rested (100%)</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="mw-sleep-notes"
              className="text-sm font-semibold text-[#3E2245]"
            >
              Optional sleep notes
            </label>
            <textarea
              id="mw-sleep-notes"
              rows={2}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="E.g. Read before bed, woke up early, peaceful room..."
              className="w-full rounded-2xl border border-[#E7D3E1] bg-[#FFFAFC] px-4 py-2.5 text-sm text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#9E6BB8] focus:outline-none"
            />
          </div>

          {statusMessage && (
            <div
              role="status"
              className={`rounded-2xl border px-4 py-2.5 text-xs font-medium ${
                statusMessage.type === "success"
                  ? "border-[#C7E0D0] bg-[#EFF8F2] text-[#2F6444]"
                  : "border-[#F1C3D1] bg-[#FDF0F4] text-[#942E50]"
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#8D6FB2] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#775A9B] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {existingForDate ? "Update Sleep Log" : "Save Sleep Log"}
          </button>
        </form>

        {/* Right column: Illustration + Sleep Hygiene Suggestions */}
        <div className="xl:col-span-5 space-y-5">
          <div className="overflow-hidden rounded-[1.75rem] border border-[#EBD6E5] bg-white shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)]">
            <div className="relative aspect-[16/9] w-full bg-[#F7EDF7]">
              <Image
                src="/mentalwellbeing/sleep-wellness.jpg"
                alt="Peaceful sleep wellness illustration"
                fill
                sizes="(max-width: 1280px) 100vw, 420px"
                className="object-cover"
              />
            </div>
            <div className="p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold text-[#3E2245] flex items-center gap-2">
                <Lightbulb
                  className="h-4.5 w-4.5 text-[#9864B0]"
                  aria-hidden="true"
                />
                General Sleep Hygiene Ideas
              </h2>
              <ul className="space-y-2 text-xs text-[#614768] leading-relaxed">
                {SLEEP_HYGIENE_TIPS.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#B582C8] shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-1 flex flex-wrap gap-2">
                <Link
                  href="/mentalwellbeing/practices?tab=meditation"
                  className="rounded-full border border-[#DFC7E4] bg-[#FAF2FA] px-3 py-1 text-[11px] font-semibold text-[#643C70] hover:bg-[#F3E2F4]"
                >
                  Evening Breathing
                </Link>
                <Link
                  href="/mentalwellbeing/practices?tab=yoga"
                  className="rounded-full border border-[#DFC7E4] bg-[#FAF2FA] px-3 py-1 text-[11px] font-semibold text-[#643C70] hover:bg-[#F3E2F4]"
                >
                  Gentle Sleep Yoga
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly / Monthly Sleep Charts */}
      <section className="rounded-[1.75rem] border border-[#E7D5EE] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#3E2245]">
              {chartRange === 7 ? "Weekly" : "Monthly"} Sleep Duration &amp;
              Quality
            </h2>
            <p className="text-xs text-[#7E6484]">
              Built solely from your saved sleep records.
            </p>
          </div>
          <div className="inline-flex rounded-full border border-[#ECD6E3] bg-[#FAF2F8] p-1">
            <button
              type="button"
              onClick={() => setChartRange(7)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer ${
                chartRange === 7
                  ? "bg-[#8D6FB2] text-white"
                  : "text-[#6B4A73] hover:bg-white/70"
              }`}
            >
              7 Days
            </button>
            <button
              type="button"
              onClick={() => setChartRange(30)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer ${
                chartRange === 30
                  ? "bg-[#8D6FB2] text-white"
                  : "text-[#6B4A73] hover:bg-white/70"
              }`}
            >
              30 Days
            </button>
          </div>
        </div>

        {chartData.length === 0 ? (
          <EmptyState
            icon={<TrendingUp className="h-5 w-5" />}
            title="No sleep chart data in this range"
            description="Save a daily sleep entry above to visualise duration hours and sleep quality."
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="h-60 w-full">
              <p className="text-xs font-semibold text-[#5E387B] mb-2">
                Sleep Duration (hours)
              </p>
              <ResponsiveContainer width="100%" height="90%">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1E1EC" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "#7C6082" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 12]}
                    tick={{ fontSize: 11, fill: "#7C6082" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #EBD5E3",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="hours"
                    name="Hours"
                    fill="#9A78C1"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="h-60 w-full">
              <p className="text-xs font-semibold text-[#A44E79] mb-2">
                Sleep Quality (%)
              </p>
              <ResponsiveContainer width="100%" height="90%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="mwSleepQ" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="#D474A1"
                        stopOpacity={0.35}
                      />
                      <stop
                        offset="95%"
                        stopColor="#D474A1"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1E1EC" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "#7C6082" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: "#7C6082" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #EBD5E3",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="quality"
                    name="Quality %"
                    stroke="#C76192"
                    strokeWidth={2.5}
                    fill="url(#mwSleepQ)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </section>

      {/* Recent Sleep History */}
      <section className="rounded-[1.75rem] border border-[#E7D5EE] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#3E2245]">
          Recent Sleep History
        </h2>
        {records.length === 0 ? (
          <EmptyState
            icon={<Moon className="h-5 w-5" />}
            title="No sleep records yet"
            description="Once you log your sleep, you can review, edit, or remove records here."
          />
        ) : (
          <div className="space-y-2.5">
            {records.slice(0, 14).map((rec) => (
              <article
                key={rec.id}
                className="rounded-2xl border border-[#F0DCE6] bg-[#FFFAFC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#3E2245]">
                      {rec.dateKey}
                    </span>
                    <span className="rounded-full bg-[#F5EAF9] border border-[#E4D1EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#643E80]">
                      {formatDurationHours(rec.durationMinutes)}
                    </span>
                    <span className="rounded-full bg-[#FDEEF5] border border-[#F2D1E1] px-2.5 py-0.5 text-[11px] font-semibold text-[#9A426B]">
                      {rec.qualityScore}% quality
                    </span>
                    <span className="text-[11px] text-[#84698B]">
                      {rec.bedtime} – {rec.wakeTime}
                    </span>
                  </div>
                  {rec.notes && (
                    <p className="text-xs text-[#644B6A]">{rec.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      loadDateIntoForm(rec.dateKey);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E2CCE0] bg-white px-3 py-1.5 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>

                  {confirmDeleteId === rec.id ? (
                    <button
                      type="button"
                      disabled={deletingId === rec.id}
                      onClick={() => handleDelete(rec.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#C94D73] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#AE3B5F] cursor-pointer disabled:opacity-60"
                    >
                      {deletingId === rec.id && (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      )}
                      Confirm
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(rec.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#F2C9D6] bg-white px-3 py-1.5 text-xs font-semibold text-[#A13D61] hover:bg-[#FDF0F4] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <SafetyBanner compact />
    </div>
  );
}
