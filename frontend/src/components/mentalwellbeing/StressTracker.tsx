"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Flower2,
  Hand,
  Headphones,
  Loader2,
  Pencil,
  ShieldAlert,
  Sparkles,
  Trash2,
  TrendingUp,
  Wind,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { STRESS_LEVEL_OPTIONS } from "@/lib/mentalwellbeing/constants";
import {
  buildDateRangeKeys,
  formatShortDateLabel,
  summarizeStressRecords,
} from "@/lib/mentalwellbeing/analytics";
import { EmptyState } from "@/components/mentalwellbeing/EmptyState";
import { SafetyBanner } from "@/components/mentalwellbeing/SafetyBanner";
import type { StressLevel, StressRecord } from "@/types/mentalWellbeing";

interface StressTrackerProps {
  initialRecords: StressRecord[];
  todayKey: string;
  dbConfigured: boolean;
}

const LEVEL_STYLES: Record<
  StressLevel,
  { badge: string; active: string; bar: string }
> = {
  low: {
    badge: "bg-[#EEF7F1] border-[#C5E0CE] text-[#2F6444]",
    active: "ring-2 ring-[#6CA681] bg-[#E3F3E8]",
    bar: "#6CA681",
  },
  moderate: {
    badge: "bg-[#FFF6E5] border-[#F0D6A3] text-[#7A5515]",
    active: "ring-2 ring-[#D39E46] bg-[#FDECCB]",
    bar: "#D39E46",
  },
  high: {
    badge: "bg-[#FDEBF1] border-[#F2C6D6] text-[#8F2E4F]",
    active: "ring-2 ring-[#CF638B] bg-[#FADCE7]",
    bar: "#CF638B",
  },
};

export function StressTracker({
  initialRecords,
  todayKey,
  dbConfigured,
}: StressTrackerProps) {
  const [records, setRecords] = useState<StressRecord[]>(initialRecords);
  const existingToday =
    initialRecords.find((item) => item.dateKey === todayKey) ?? null;

  const [dateKey, setDateKey] = useState(todayKey);
  const [level, setLevel] = useState<StressLevel | null>(
    existingToday?.level ?? null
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
    const map = new Map<string, StressRecord>();
    for (const item of records) {
      map.set(item.dateKey, item);
    }
    return map;
  }, [records]);

  const existingForDate = byDate.get(dateKey) ?? null;
  const summary = useMemo(() => summarizeStressRecords(records), [records]);
  const latest = records[0] ?? null;

  const loadDateIntoForm = (targetDate: string) => {
    setDateKey(targetDate);
    setStatusMessage(null);
    const match = byDate.get(targetDate);
    if (match) {
      setLevel(match.level);
      setNotes(match.notes);
    } else {
      setLevel(null);
      setNotes("");
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatusMessage(null);

    if (!level) {
      setStatusMessage({
        type: "error",
        text: "Please select Low, Moderate, or High before saving.",
      });
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/mentalwellbeing/stress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dateKey,
          level,
          notes,
        }),
      });

      const payload = (await response.json()) as {
        success: boolean;
        data?: StressRecord;
        message?: string;
      };

      if (!response.ok || !payload.success || !payload.data) {
        setStatusMessage({
          type: "error",
          text: payload.message ?? "Unable to save stress reflection.",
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
          ? `Updated stress reflection for ${saved.dateKey}.`
          : `Saved stress reflection for ${saved.dateKey}.`,
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network error while saving your stress reflection.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setStatusMessage(null);
    try {
      const response = await fetch(`/api/mentalwellbeing/stress/${id}`, {
        method: "DELETE",
      });
      const payload = (await response.json()) as {
        success: boolean;
        message?: string;
      };
      if (!response.ok || !payload.success) {
        setStatusMessage({
          type: "error",
          text: payload.message ?? "Unable to delete stress record.",
        });
        return;
      }
      setRecords((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      setStatusMessage({ type: "success", text: "Stress record deleted." });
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
          score: rec.score,
          level: rec.level,
        };
      });
  }, [byDate, chartRange, todayKey]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F0D3E1] bg-white/90 px-3 py-1 text-xs font-medium text-[#7C4C6A]">
            <Wind className="h-3.5 w-3.5 text-[#C26791]" aria-hidden="true" />
            Sleep &amp; Stress Wellness Monitor &middot; Stress
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#3E2245]">
            Stress Wellness Monitor
          </h1>
          <p className="text-sm text-[#6E5673] max-w-2xl leading-relaxed">
            Reflect gently on your daily stress load and explore supportive
            calming activities—personal self-reflection only, never a medical
            measurement.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/mentalwellbeing/sleep"
            className="rounded-full border border-[#DFC7DE] bg-[#FAF2FA] px-4 py-1.5 text-xs font-semibold text-[#643C70] hover:bg-[#F3E2F4] transition-colors"
          >
            Open Sleep Tracker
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
          stress records.
        </div>
      )}

      {/* Non-medical reminder */}
      <div
        role="note"
        className="rounded-2xl border border-[#EFCCD9] bg-[#FFF8FB] px-4 py-3 text-xs text-[#6F3F57] flex items-center gap-2.5"
      >
        <ShieldAlert className="h-4 w-4 shrink-0 text-[#AE4D72]" />
        <span>
          Stress check-ins reflect your subjective daily experience—they are not
          clinical stress measurements or medical diagnoses.
        </span>
      </div>

      {/* Current Stress Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-[1.5rem] border border-[#EFD6E3] bg-white/95 p-5">
          <p className="text-xs font-semibold text-[#7A5D85]">Latest Level</p>
          <p className="mt-1.5 font-display text-2xl font-semibold capitalize text-[#3E2245]">
            {latest ? latest.level : "—"}
          </p>
          <p className="text-[11px] text-[#84698B] mt-0.5">
            {latest ? latest.dateKey : "Not logged yet"}
          </p>
        </div>
        <div className="rounded-[1.5rem] border border-[#C5E0CE] bg-[#F5FBF7] p-5">
          <p className="text-xs font-semibold text-[#3C6D4F]">Low Days</p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#2C583D]">
            {summary.counts.low}
          </p>
        </div>
        <div className="rounded-[1.5rem] border border-[#F0D6A3] bg-[#FFF9ED] p-5">
          <p className="text-xs font-semibold text-[#7D5717]">Moderate Days</p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#69480F]">
            {summary.counts.moderate}
          </p>
        </div>
        <div className="rounded-[1.5rem] border border-[#F2C6D6] bg-[#FEF4F8] p-5">
          <p className="text-xs font-semibold text-[#8F2E4F]">High Days</p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#782240]">
            {summary.counts.high}
          </p>
        </div>
      </div>

      {/* Form + Recommended Calming Activities */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-7 rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-7 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F3E2EC] pb-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#3E2245]">
                {existingForDate
                  ? `Edit Stress Check-In (${dateKey})`
                  : "Daily Stress Check-In"}
              </h2>
              <p className="text-xs text-[#7E6484] mt-0.5">
                How demanding did today feel overall?
              </p>
            </div>
            <input
              type="date"
              max={todayKey}
              value={dateKey}
              onChange={(e) => loadDateIntoForm(e.target.value)}
              aria-label="Stress check-in date"
              className="rounded-xl border border-[#E5CFE0] bg-[#FFFAFC] px-3 py-1.5 text-xs text-[#3E2245] focus:border-[#B678C4] focus:outline-none"
            />
          </div>

          <fieldset className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <legend className="sr-only">Stress level</legend>
            {STRESS_LEVEL_OPTIONS.map((opt) => {
              const selected = level === opt.value;
              const style = LEVEL_STYLES[opt.value];
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setLevel(opt.value)}
                  className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    style.badge
                  } ${selected ? `${style.active} shadow-sm` : "opacity-90 hover:opacity-100"}`}
                >
                  <span className="block font-display text-lg font-semibold">
                    {opt.label}
                  </span>
                  <span className="mt-1 block text-xs opacity-90 leading-relaxed">
                    {opt.description}
                  </span>
                </button>
              );
            })}
          </fieldset>

          <div className="space-y-1.5">
            <label
              htmlFor="mw-stress-notes"
              className="text-sm font-semibold text-[#3E2245]"
            >
              Optional reflection notes
            </label>
            <textarea
              id="mw-stress-notes"
              rows={3}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What contributed to your pace today, or what helped you unwind?"
              className="w-full rounded-2xl border border-[#E7D3E1] bg-[#FFFAFC] px-4 py-3 text-sm text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#9E6BB8] focus:outline-none"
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
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] px-6 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60 transition cursor-pointer"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {existingForDate ? "Update Stress Check-In" : "Save Stress Check-In"}
          </button>
        </form>

        {/* Recommended Calming Activities */}
        <section
          aria-label="Recommended calming activities"
          className="xl:col-span-5 rounded-[1.75rem] border border-[#E7D5EE] bg-gradient-to-br from-[#FBF4FD] to-[#FDF1F7] p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-4"
        >
          <div>
            <h2 className="font-display text-lg font-semibold text-[#3E2245] flex items-center gap-2">
              <Sparkles
                className="h-4.5 w-4.5 text-[#B463A0]"
                aria-hidden="true"
              />
              General Relaxation Ideas
            </h2>
            <p className="text-xs text-[#6E5673] mt-1 leading-relaxed">
              Choose a short, low-pressure pause from Mindful Moments whenever
              your day feels full.
            </p>
          </div>

          <div className="space-y-2.5">
            <Link
              href="/mentalwellbeing/practices?tab=meditation"
              className="flex items-center gap-3 rounded-2xl border border-[#EAD5E9] bg-white p-3.5 hover:bg-[#FAF2FB] transition-colors"
            >
              <span className="h-9 w-9 shrink-0 rounded-xl bg-[#F5EAF9] text-[#8E56A8] flex items-center justify-center">
                <Headphones className="h-4.5 w-4.5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[#3E2245]">
                  Guided Breathing &amp; Meditation
                </p>
                <p className="text-[11px] text-[#7A5E81]">
                  4-4-6 exhale pacing &amp; quiet 5-minute timers
                </p>
              </div>
            </Link>

            <Link
              href="/mentalwellbeing/practices?tab=yoga"
              className="flex items-center gap-3 rounded-2xl border border-[#EAD5E9] bg-white p-3.5 hover:bg-[#FAF2FB] transition-colors"
            >
              <span className="h-9 w-9 shrink-0 rounded-xl bg-[#FDEEF5] text-[#C25D8B] flex items-center justify-center">
                <Flower2 className="h-4.5 w-4.5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[#3E2245]">
                  Gentle Stress-Relief Yoga
                </p>
                <p className="text-[11px] text-[#7A5E81]">
                  Balasana, Cat-Cow, or Legs-Up-the-Wall
                </p>
              </div>
            </Link>

            <Link
              href="/mentalwellbeing/practices?tab=acupressure"
              className="flex items-center gap-3 rounded-2xl border border-[#EAD5E9] bg-white p-3.5 hover:bg-[#FAF2FB] transition-colors"
            >
              <span className="h-9 w-9 shrink-0 rounded-xl bg-[#FBF2EB] text-[#AC6E48] flex items-center justify-center">
                <Hand className="h-4.5 w-4.5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[#3E2245]">
                  Educational Acupressure Points
                </p>
                <p className="text-[11px] text-[#7A5E81]">
                  Light-touch awareness pauses &amp; safety notes
                </p>
              </div>
            </Link>
          </div>
        </section>
      </div>

      {/* Weekly / Monthly Stress Graph */}
      <section className="rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#3E2245]">
              {chartRange === 7 ? "Weekly" : "Monthly"} Stress Trend
            </h2>
            <p className="text-xs text-[#7E6484]">
              1 = Low &middot; 2 = Moderate &middot; 3 = High (real saved logs
              only).
            </p>
          </div>
          <div className="inline-flex rounded-full border border-[#ECD6E3] bg-[#FAF2F8] p-1">
            <button
              type="button"
              onClick={() => setChartRange(7)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer ${
                chartRange === 7
                  ? "bg-[#9E6BB8] text-white"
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
                  ? "bg-[#9E6BB8] text-white"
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
            title="No stress reflections in this range yet"
            description="Save a daily stress check-in above to populate your weekly and monthly charts."
          />
        ) : (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F1E1EC" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#7C6082" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 3]}
                  ticks={[1, 2, 3]}
                  tickFormatter={(val: number) =>
                    val === 1 ? "Low" : val === 2 ? "Mod" : val === 3 ? "High" : ""
                  }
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
                  dataKey="score"
                  name="Stress (1-3)"
                  fill="#C7739F"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Stress History */}
      <section className="rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#3E2245]">
          Stress History
        </h2>
        {records.length === 0 ? (
          <EmptyState
            icon={<Wind className="h-5 w-5" />}
            title="No stress check-ins yet"
            description="Your daily stress reflections will appear here once saved."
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
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        LEVEL_STYLES[rec.level].badge
                      }`}
                    >
                      {rec.level}
                    </span>
                    <span className="text-xs font-semibold text-[#3E2245]">
                      {rec.dateKey}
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
