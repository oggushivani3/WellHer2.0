"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Flame,
  Loader2,
  Pencil,
  Plus,
  SmilePlus,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  EMOTION_TAG_SUGGESTIONS,
  MOOD_OPTIONS,
  MOOD_SCORE_MAP,
} from "@/lib/mentalwellbeing/constants";
import {
  buildDateRangeKeys,
  calculateCheckInStreak,
  formatShortDateLabel,
  summarizeMoodPatterns,
} from "@/lib/mentalwellbeing/analytics";
import { EmptyState } from "@/components/mentalwellbeing/EmptyState";
import { SafetyBanner } from "@/components/mentalwellbeing/SafetyBanner";
import type { MoodCheckInRecord, MoodType } from "@/types/mentalWellbeing";

interface MoodCheckInFormProps {
  initialCheckIns: MoodCheckInRecord[];
  todayKey: string;
  initialMood?: MoodType | null;
  aiAssistantConsent: boolean;
  dbConfigured: boolean;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export function MoodCheckInForm({
  initialCheckIns,
  todayKey,
  initialMood = null,
  aiAssistantConsent,
  dbConfigured,
}: MoodCheckInFormProps) {
  const [checkIns, setCheckIns] = useState<MoodCheckInRecord[]>(initialCheckIns);

  const initialEntry =
    initialCheckIns.find((entry) => entry.dateKey === todayKey) ?? null;

  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [mood, setMood] = useState<MoodType | null>(
    initialEntry?.mood ?? initialMood ?? null
  );
  const [stressLevel, setStressLevel] = useState<number>(
    initialEntry?.stressLevel ?? 3
  );
  const [energyLevel, setEnergyLevel] = useState<number>(
    initialEntry?.energyLevel ?? 3
  );
  const [tags, setTags] = useState<string[]>(initialEntry?.tags ?? []);
  const [customTag, setCustomTag] = useState("");
  const [notes, setNotes] = useState(initialEntry?.notes ?? "");

  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [chartRange, setChartRange] = useState<7 | 30>(7);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const [year, month] = todayKey.split("-").map(Number);
    return { year: year || 2026, month: (month || 1) - 1 };
  });

  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{
    text: string;
    notice: string;
    source: "groq" | "fallback";
  } | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const checkInByDate = useMemo(() => {
    const map = new Map<string, MoodCheckInRecord>();
    for (const entry of checkIns) {
      map.set(entry.dateKey, entry);
    }
    return map;
  }, [checkIns]);

  const existingForSelectedDate = checkInByDate.get(selectedDateKey) ?? null;

  const loadDateIntoForm = (dateKey: string) => {
    setSelectedDateKey(dateKey);
    setStatusMessage(null);
    const entry = checkInByDate.get(dateKey);
    if (entry) {
      setMood(entry.mood);
      setStressLevel(entry.stressLevel);
      setEnergyLevel(entry.energyLevel);
      setTags(entry.tags);
      setNotes(entry.notes);
    } else {
      setMood(null);
      setStressLevel(3);
      setEnergyLevel(3);
      setTags([]);
      setNotes("");
    }
  };

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag)
        ? prev.filter((item) => item !== tag)
        : prev.length < 8
          ? [...prev, tag]
          : prev
    );
  };

  const handleAddCustomTag = () => {
    const cleaned = customTag.trim();
    if (!cleaned || tags.includes(cleaned) || tags.length >= 8) return;
    setTags((prev) => [...prev, cleaned.slice(0, 30)]);
    setCustomTag("");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatusMessage(null);

    if (!mood) {
      setStatusMessage({
        type: "error",
        text: "Please select how you are feeling before saving.",
      });
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/mentalwellbeing/check-ins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dateKey: selectedDateKey,
          mood,
          stressLevel,
          energyLevel,
          tags,
          notes,
        }),
      });

      const payload = (await response.json()) as {
        success: boolean;
        data?: MoodCheckInRecord;
        message?: string;
      };

      if (!response.ok || !payload.success || !payload.data) {
        setStatusMessage({
          type: "error",
          text: payload.message ?? "Unable to save check-in.",
        });
        return;
      }

      const saved = payload.data;
      setCheckIns((prev) => {
        const filtered = prev.filter((item) => item.dateKey !== saved.dateKey);
        return [saved, ...filtered].sort((a, b) =>
          b.dateKey.localeCompare(a.dateKey)
        );
      });

      setStatusMessage({
        type: "success",
        text: existingForSelectedDate
          ? `Updated check-in for ${saved.dateKey}.`
          : `Saved check-in for ${saved.dateKey}.`,
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network error while saving your check-in. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setStatusMessage(null);
    try {
      const response = await fetch(`/api/mentalwellbeing/check-ins/${id}`, {
        method: "DELETE",
      });
      const payload = (await response.json()) as {
        success: boolean;
        message?: string;
      };

      if (!response.ok || !payload.success) {
        setStatusMessage({
          type: "error",
          text: payload.message ?? "Unable to delete check-in.",
        });
        return;
      }

      setCheckIns((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      if (existingForSelectedDate?.id === id) {
        setMood(null);
        setStressLevel(3);
        setEnergyLevel(3);
        setTags([]);
        setNotes("");
      }
      setStatusMessage({ type: "success", text: "Check-in removed." });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Unable to delete check-in right now.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleGetAiSuggestions = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const response = await fetch(
        "/api/mentalwellbeing/check-ins/suggestions",
        {
          method: "POST",
        }
      );
      const payload = (await response.json()) as {
        success: boolean;
        data?: {
          source: "groq" | "fallback";
          suggestion: string;
          notice: string;
        };
        message?: string;
      };

      if (!response.ok || !payload.success || !payload.data) {
        setAiError(
          payload.message ?? "Unable to load suggestions right now."
        );
        return;
      }

      setAiSuggestion({
        text: payload.data.suggestion,
        notice: payload.data.notice,
        source: payload.data.source,
      });
    } catch {
      setAiError("Network error while reaching the suggestions service.");
    } finally {
      setAiLoading(false);
    }
  };

  const summary = useMemo(() => summarizeMoodPatterns(checkIns), [checkIns]);
  const streakDays = useMemo(
    () =>
      calculateCheckInStreak(
        checkIns.map((entry) => entry.dateKey),
        todayKey
      ),
    [checkIns, todayKey]
  );

  const chartData = useMemo(() => {
    const keys = buildDateRangeKeys(todayKey, chartRange);
    return keys
      .filter((key) => checkInByDate.has(key))
      .map((key) => {
        const entry = checkInByDate.get(key)!;
        return {
          dateKey: key,
          label:
            chartRange === 7 ? formatShortDateLabel(key) : key.slice(5),
          moodScore: MOOD_SCORE_MAP[entry.mood],
          stressLevel: entry.stressLevel,
          energyLevel: entry.energyLevel,
        };
      });
  }, [checkInByDate, chartRange, todayKey]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(
      Date.UTC(calendarMonth.year, calendarMonth.month, 1)
    );
    const startWeekday = firstDay.getUTCDay();
    const daysInMonth = new Date(
      Date.UTC(calendarMonth.year, calendarMonth.month + 1, 0)
    ).getUTCDate();

    const cells: Array<{ dateKey: string; day: number } | null> = [];
    for (let i = 0; i < startWeekday; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const mm = String(calendarMonth.month + 1).padStart(2, "0");
      const dd = String(day).padStart(2, "0");
      cells.push({ dateKey: `${calendarMonth.year}-${mm}-${dd}`, day });
    }
    return cells;
  }, [calendarMonth]);

  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(calendarMonth.year, calendarMonth.month, 1)));

  const shiftMonth = (delta: number) => {
    setCalendarMonth((prev) => {
      const dt = new Date(Date.UTC(prev.year, prev.month + delta, 1));
      return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() };
    });
  };

  const dominantMoodMeta = summary.dominantMood
    ? MOOD_OPTIONS.find((item) => item.value === summary.dominantMood)
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#ECCBD9] bg-white/85 px-3 py-1 text-xs font-medium text-[#7C4C6A]">
            <SmilePlus className="h-3.5 w-3.5 text-[#C45D8B]" aria-hidden="true" />
            HERMind &middot; AI Mood &amp; Emotion Tracker
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#3E2245]">
            Daily Mood Check-In
          </h1>
          <p className="text-sm text-[#6E5673] max-w-2xl leading-relaxed">
            Record how you are feeling today, notice gentle emotional patterns,
            and receive optional self-care suggestions powered by WellHer.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#EFD6C4] bg-[#FFF4EC] px-3.5 py-1.5 text-xs font-semibold text-[#945C36]">
            <Flame className="h-3.5 w-3.5 text-[#CC7744]" aria-hidden="true" />
            {streakDays} day streak
          </div>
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
          mood check-ins.
        </div>
      )}

      {/* Main grid: Form + Summary/AI */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Check-in form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-7 rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-7 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F3E2EC] pb-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#3E2245]">
                {existingForSelectedDate
                  ? `Edit check-in (${selectedDateKey})`
                  : selectedDateKey === todayKey
                    ? "How are you feeling today?"
                    : `Check-in for ${selectedDateKey}`}
              </h2>
              <p className="text-xs text-[#7E6484] mt-0.5">
                One saved check-in per day — updating replaces that day&apos;s
                entry cleanly.
              </p>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-[#5A3463]">
              <span className="sr-only">Check-in date</span>
              <input
                type="date"
                max={todayKey}
                value={selectedDateKey}
                onChange={(e) => loadDateIntoForm(e.target.value)}
                className="rounded-xl border border-[#E5CFE0] bg-[#FFFAFC] px-3 py-1.5 text-xs text-[#3E2245] focus:border-[#B678C4] focus:outline-none focus:ring-2 focus:ring-[#E5CCF0]"
              />
            </label>
          </div>

          {/* Mood selection cards */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[#3E2245]">
              Select your current mood
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {MOOD_OPTIONS.map((option) => {
                const selected = mood === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setMood(option.value)}
                    className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left transition-all cursor-pointer ${
                      option.chipClass
                    } ${
                      selected
                        ? `${option.activeClass} shadow-sm`
                        : "hover:-translate-y-0.5 opacity-90 hover:opacity-100"
                    }`}
                  >
                    <span className="text-2xl leading-none" aria-hidden="true">
                      {option.emoji}
                    </span>
                    <span className="text-sm font-semibold">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Stress & Energy */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="mw-stress-range"
                  className="text-sm font-semibold text-[#3E2245]"
                >
                  Stress Level
                </label>
                <span className="rounded-full bg-[#FDEBF1] border border-[#F2C9D8] px-2.5 py-0.5 text-xs font-semibold text-[#8E3556]">
                  {stressLevel} / 5
                </span>
              </div>
              <input
                id="mw-stress-range"
                type="range"
                min={1}
                max={5}
                step={1}
                value={stressLevel}
                onChange={(e) => setStressLevel(Number(e.target.value))}
                className="w-full accent-[#C96B93] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#8B6D90]">
                <span>1 Calm</span>
                <span>3 Moderate</span>
                <span>5 High</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="mw-energy-range"
                  className="text-sm font-semibold text-[#3E2245]"
                >
                  Energy Level
                </label>
                <span className="rounded-full bg-[#F3ECFB] border border-[#DECBF0] px-2.5 py-0.5 text-xs font-semibold text-[#5E3A7F]">
                  {energyLevel} / 5
                </span>
              </div>
              <input
                id="mw-energy-range"
                type="range"
                min={1}
                max={5}
                step={1}
                value={energyLevel}
                onChange={(e) => setEnergyLevel(Number(e.target.value))}
                className="w-full accent-[#9868B6] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#8B6D90]">
                <span>1 Drained</span>
                <span>3 Steady</span>
                <span>5 Energised</span>
              </div>
            </div>
          </div>

          {/* Emotion tags */}
          <div className="space-y-2.5">
            <p className="text-sm font-semibold text-[#3E2245]">
              Optional emotion tags{" "}
              <span className="text-xs font-normal text-[#8B6D90]">
                ({tags.length}/8)
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              {EMOTION_TAG_SUGGESTIONS.map((tag) => {
                const active = tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleTag(tag)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-[#A973BF] bg-[#A973BF] text-white"
                        : "border-[#EAD6E3] bg-[#FFF8FB] text-[#66456C] hover:bg-[#F7E9F2]"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomTag();
                  }
                }}
                placeholder="Add custom tag..."
                maxLength={30}
                className="flex-1 rounded-xl border border-[#E7D3E1] bg-white px-3 py-2 text-xs text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#B678C4] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustomTag}
                className="inline-flex items-center gap-1 rounded-xl border border-[#DFC7DA] bg-[#FAF2F8] px-3 py-2 text-xs font-semibold text-[#643A70] hover:bg-[#F2E2F0] transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add
              </button>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label
              htmlFor="mw-checkin-notes"
              className="text-sm font-semibold text-[#3E2245]"
            >
              Optional reflection notes
            </label>
            <textarea
              id="mw-checkin-notes"
              rows={3}
              maxLength={1000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anything on your mind today? Notes remain private and are never sent to AI suggestions."
              className="w-full rounded-2xl border border-[#E7D3E1] bg-[#FFFAFC] px-4 py-3 text-sm text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#B678C4] focus:outline-none focus:ring-2 focus:ring-[#E5CCF0]"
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

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_rgba(158,107,184,0.65)] hover:opacity-95 disabled:opacity-60 transition cursor-pointer"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {existingForSelectedDate ? "Update Check-In" : "Save Check-In"}
            </button>

            {selectedDateKey !== todayKey && (
              <button
                type="button"
                onClick={() => loadDateIntoForm(todayKey)}
                className="rounded-full border border-[#E4CEE0] bg-white px-4 py-2.5 text-xs font-semibold text-[#643A70] hover:bg-[#FCEFF5] transition-colors cursor-pointer"
              >
                Jump to Today
              </button>
            )}
          </div>
        </form>

        {/* Right column: Pattern Summary + AI Self-Care Suggestions */}
        <div className="xl:col-span-5 space-y-5">
          {/* Summary cards */}
          <section
            aria-label="Mood pattern summary"
            className="rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-4"
          >
            <div className="flex items-center gap-2">
              <TrendingUp
                className="h-4.5 w-4.5 text-[#9C65B3]"
                aria-hidden="true"
              />
              <h2 className="font-display text-lg font-semibold text-[#3E2245]">
                Mood Pattern Summary
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#F0DCE6] bg-[#FCF6FA] p-3.5">
                <p className="text-[11px] font-medium text-[#7D6182]">
                  Total Check-Ins
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-[#3E2245]">
                  {summary.totalCheckIns}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E6D6EE] bg-[#F8F1FC] p-3.5">
                <p className="text-[11px] font-medium text-[#7D6182]">
                  Most Frequent
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-[#3E2245]">
                  {dominantMoodMeta
                    ? `${dominantMoodMeta.emoji} ${dominantMoodMeta.label}`
                    : "—"}
                </p>
              </div>
              <div className="rounded-2xl border border-[#F2D2DF] bg-[#FEF4F8] p-3.5">
                <p className="text-[11px] font-medium text-[#7D6182]">
                  Avg Stress
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-[#3E2245]">
                  {summary.averageStress !== null
                    ? `${summary.averageStress}/5`
                    : "—"}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E5D7EF] bg-[#F9F4FD] p-3.5">
                <p className="text-[11px] font-medium text-[#7D6182]">
                  Avg Energy
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-[#3E2245]">
                  {summary.averageEnergy !== null
                    ? `${summary.averageEnergy}/5`
                    : "—"}
                </p>
              </div>
            </div>
          </section>

          {/* AI Self-Care Suggestions */}
          <section
            aria-label="Personalised self-care suggestions"
            className="rounded-[1.75rem] border border-[#E7D3EF] bg-gradient-to-br from-[#FBF5FE] via-white to-[#FDF1F7] p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#3E2245] flex items-center gap-2">
                  <Sparkles
                    className="h-4.5 w-4.5 text-[#B463A0]"
                    aria-hidden="true"
                  />
                  Personalised Self-Care Ideas
                </h2>
                <p className="text-xs text-[#735A7A] mt-1 leading-relaxed">
                  Powered by WellHer&apos;s server-side Groq connection. Uses
                  only aggregated mood patterns—never private notes or journal
                  entries.
                </p>
              </div>
            </div>

            {!aiAssistantConsent ? (
              <div className="rounded-2xl border border-[#E9D3E6] bg-white/85 p-4 space-y-2.5 text-xs text-[#64466B]">
                <p className="leading-relaxed">
                  AI suggestions require your explicit consent. Enable{" "}
                  <strong>AI Assistant Consent</strong> in your WellHer profile
                  whenever you feel comfortable.
                </p>
                <Link
                  href="/complete-profile"
                  className="inline-flex items-center rounded-full bg-[#9E6BB8] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#8654A0] transition-colors"
                >
                  Review Consent in Profile
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={handleGetAiSuggestions}
                  className="inline-flex items-center gap-2 rounded-full bg-[#9E6BB8] px-5 py-2 text-xs font-semibold text-white hover:bg-[#8654A0] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {aiLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  Get Gentle Suggestions
                </button>

                {aiError && (
                  <p className="rounded-xl border border-[#F1C3D1] bg-[#FDF0F4] px-3 py-2 text-xs text-[#942E50]">
                    {aiError}
                  </p>
                )}

                {aiSuggestion && (
                  <div className="rounded-2xl border border-[#E8D5EB] bg-white p-4 space-y-2">
                    <p className="text-xs text-[#43264B] whitespace-pre-line leading-relaxed">
                      {aiSuggestion.text}
                    </p>
                    <p className="text-[11px] text-[#8B6D90] border-t border-[#F4E6F2] pt-2">
                      {aiSuggestion.notice}
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                href="/mentalwellbeing/practices?tab=meditation"
                className="rounded-full border border-[#DFC7E4] bg-white px-3 py-1 text-[11px] font-semibold text-[#6E407C] hover:bg-[#F7ECF9] transition-colors"
              >
                Try Guided Breathing
              </Link>
              <Link
                href="/mentalwellbeing/practices?tab=yoga"
                className="rounded-full border border-[#DFC7E4] bg-white px-3 py-1 text-[11px] font-semibold text-[#6E407C] hover:bg-[#F7ECF9] transition-colors"
              >
                Explore Gentle Yoga
              </Link>
            </div>
          </section>
        </div>
      </div>

      {/* Charts + Mood Calendar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Weekly / Monthly Mood Chart */}
        <section
          aria-label="Mood trends graph"
          className="xl:col-span-7 rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#3E2245]">
                {chartRange === 7 ? "Weekly" : "Monthly"} Mood Graph
              </h2>
              <p className="text-xs text-[#7E6484]">
                Mood (1–5), Energy (1–5), and Stress (1–5) from saved entries.
              </p>
            </div>

            <div className="inline-flex rounded-full border border-[#ECD6E3] bg-[#FAF2F8] p-1">
              <button
                type="button"
                onClick={() => setChartRange(7)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  chartRange === 7
                    ? "bg-[#9F6DB5] text-white"
                    : "text-[#6B4A73] hover:bg-white/70"
                }`}
              >
                7 Days
              </button>
              <button
                type="button"
                onClick={() => setChartRange(30)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  chartRange === 30
                    ? "bg-[#9F6DB5] text-white"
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
              title="No mood data in this range yet"
              description="Save a daily mood check-in above to populate your real weekly and monthly mood trend charts."
            />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="herMoodGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#B876C8" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#B876C8" stopOpacity={0.02} />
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
                    domain={[1, 5]}
                    ticks={[1, 2, 3, 4, 5]}
                    tick={{ fontSize: 11, fill: "#7C6082" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "14px",
                      border: "1px solid #EBD5E3",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="moodScore"
                    name="Mood"
                    stroke="#9859B0"
                    strokeWidth={2.5}
                    fill="url(#herMoodGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="energyLevel"
                    name="Energy"
                    stroke="#5C8F70"
                    strokeWidth={2}
                    fillOpacity={0}
                  />
                  <Area
                    type="monotone"
                    dataKey="stressLevel"
                    name="Stress"
                    stroke="#D16B92"
                    strokeWidth={2}
                    fillOpacity={0}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Interactive Mood Calendar */}
        <section
          aria-label="Mood calendar"
          className="xl:col-span-5 rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#3E2245] flex items-center gap-2">
              <CalendarDays
                className="h-4.5 w-4.5 text-[#C4628D]"
                aria-hidden="true"
              />
              {monthLabel}
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="h-8 w-8 rounded-full border border-[#EBD6E3] bg-white flex items-center justify-center text-[#5A3463] hover:bg-[#FCEFF5] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="h-8 w-8 rounded-full border border-[#EBD6E3] bg-white flex items-center justify-center text-[#5A3463] hover:bg-[#FCEFF5] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wide text-[#8E7294]">
            {WEEKDAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell, index) => {
              if (!cell) {
                return <div key={`empty-${index}`} className="h-10" />;
              }
              const entry = checkInByDate.get(cell.dateKey);
              const meta = entry
                ? MOOD_OPTIONS.find((item) => item.value === entry.mood)
                : null;
              const isSelected = selectedDateKey === cell.dateKey;
              const isFuture = cell.dateKey > todayKey;

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  disabled={isFuture}
                  onClick={() => loadDateIntoForm(cell.dateKey)}
                  title={
                    meta
                      ? `${cell.dateKey}: ${meta.label}`
                      : `Log mood for ${cell.dateKey}`
                  }
                  className={`h-10 rounded-xl border text-xs font-medium flex flex-col items-center justify-center transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    isSelected
                      ? "border-[#9F6DB5] ring-2 ring-[#DFC2EB] bg-[#F7ECFB]"
                      : meta
                        ? `${meta.chipClass}`
                        : "border-[#F2E3EC] bg-[#FFFCFE] text-[#6E5673] hover:bg-[#FCEFF5]"
                  }`}
                >
                  <span className="text-[10px] leading-none">{cell.day}</span>
                  {meta && (
                    <span
                      className="text-[11px] leading-none mt-0.5"
                      aria-hidden="true"
                    >
                      {meta.emoji}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[#8B6D90]">
            Click any past or current day on the calendar to view or update its
            check-in.
          </p>
        </section>
      </div>

      {/* Previous Mood Entries */}
      <section
        aria-label="Previous mood entries"
        className="rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-4"
      >
        <h2 className="font-display text-lg font-semibold text-[#3E2245]">
          Previous Mood Entries
        </h2>

        {checkIns.length === 0 ? (
          <EmptyState
            icon={<SmilePlus className="h-5 w-5" />}
            title="No saved check-ins yet"
            description="Your daily HERMind check-ins will appear here once saved."
          />
        ) : (
          <div className="space-y-3">
            {checkIns.slice(0, 12).map((entry) => {
              const meta = MOOD_OPTIONS.find(
                (item) => item.value === entry.mood
              );
              return (
                <article
                  key={entry.id}
                  className="rounded-2xl border border-[#F0DCE6] bg-[#FFFAFC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          meta?.chipClass ?? ""
                        }`}
                      >
                        {meta?.emoji} {meta?.label ?? entry.mood}
                      </span>
                      <span className="text-xs font-semibold text-[#3E2245]">
                        {entry.dateKey}
                      </span>
                      <span className="text-[11px] text-[#7E6484]">
                        Stress {entry.stressLevel}/5 &middot; Energy{" "}
                        {entry.energyLevel}/5
                      </span>
                    </div>

                    {entry.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {entry.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-[#F4EAF8] px-2.5 py-0.5 text-[10px] font-medium text-[#6B437A]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {entry.notes && (
                      <p className="text-xs text-[#644B6A] leading-relaxed">
                        {entry.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        loadDateIntoForm(entry.dateKey);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E2CCE0] bg-white px-3 py-1.5 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>

                    {confirmDeleteId === entry.id ? (
                      <button
                        type="button"
                        disabled={deletingId === entry.id}
                        onClick={() => handleDelete(entry.id)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#C94D73] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#AE3B5F] cursor-pointer disabled:opacity-60"
                      >
                        {deletingId === entry.id && (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        )}
                        Confirm Delete
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(entry.id)}
                        aria-label={`Delete check-in for ${entry.dateKey}`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#F2C9D6] bg-white px-3 py-1.5 text-xs font-semibold text-[#A13D61] hover:bg-[#FDF0F4] cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <SafetyBanner compact />
    </div>
  );
}
