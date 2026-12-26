"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import {
  ArrowRight,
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
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  EMOTION_TAG_SUGGESTIONS,
  MOOD_SCORE_MAP,
} from "@/lib/mentalwellbeing/constants";
import {
  buildDateRangeKeys,
  calculateCheckInStreak,
  formatShortDateLabel,
} from "@/lib/mentalwellbeing/analytics";
import {
  getRecommendedActivities,
  STRESS_RELIEF_ACTIVITIES,
} from "@/lib/mentalwellbeing/recommendations";
import { EmptyState } from "@/components/mentalwellbeing/EmptyState";
import { SafetyBanner } from "@/components/mentalwellbeing/SafetyBanner";
import type {
  EnergyLabelLevel,
  MentalDemandLevel,
  MoodCheckInRecord,
  MoodType,
  SleepQualityLabel,
} from "@/types/mentalWellbeing";

interface MoodCheckInFormProps {
  initialCheckIns: MoodCheckInRecord[];
  todayKey: string;
  initialMood?: MoodType | null;
  aiAssistantConsent: boolean;
  dbConfigured: boolean;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const HERMIND_MOOD_CARDS: ReadonlyArray<{
  value: MoodType;
  label: string;
  emoji: string;
  chipClass: string;
  activeClass: string;
}> = [
  {
    value: "happy",
    label: "Happy",
    emoji: "😊",
    chipClass: "bg-[#FFF6DA] border-[#F0D998] text-[#6B5013]",
    activeClass: "ring-2 ring-[#C9A34E] bg-[#FFF1C4] shadow-md",
  },
  {
    value: "calm",
    label: "Calm",
    emoji: "😌",
    chipClass: "bg-[#F3ECFB] border-[#DCCBF0] text-[#4E2F6B]",
    activeClass: "ring-2 ring-[#9B72C4] bg-[#EADFF8] shadow-md",
  },
  {
    value: "sad",
    label: "Sad",
    emoji: "😔",
    chipClass: "bg-[#E9F0FC] border-[#C8D9F5] text-[#2F4B7A]",
    activeClass: "ring-2 ring-[#6D93CE] bg-[#DCE7FA] shadow-md",
  },
  {
    value: "overwhelmed",
    label: "Overwhelmed",
    emoji: "😣",
    chipClass: "bg-[#FDEBF1] border-[#F3C8D7] text-[#7F304B]",
    activeClass: "ring-2 ring-[#D36C90] bg-[#FADBE6] shadow-md",
  },
  {
    value: "anxious",
    label: "Anxious",
    emoji: "😟",
    chipClass: "bg-[#F2E9F7] border-[#D8C2E6] text-[#5C3174]",
    activeClass: "ring-2 ring-[#8E56AE] bg-[#E8D8F2] shadow-md",
  },
];

const DEMAND_OPTIONS: ReadonlyArray<{
  value: MentalDemandLevel;
  label: string;
  stressScore: number;
}> = [
  { value: "light", label: "Light", stressScore: 2 },
  { value: "moderate", label: "Moderate", stressScore: 3 },
  { value: "very-demanding", label: "Very demanding", stressScore: 4 },
];

const ENERGY_OPTIONS: ReadonlyArray<{
  value: EnergyLabelLevel;
  label: string;
  energyScore: number;
}> = [
  { value: "high", label: "High", energyScore: 5 },
  { value: "balanced", label: "Balanced", energyScore: 3 },
  { value: "low", label: "Low", energyScore: 1 },
];

const SLEEP_OPTIONS: ReadonlyArray<{
  value: SleepQualityLabel;
  label: string;
}> = [
  { value: "well", label: "Well" },
  { value: "average", label: "Average" },
  { value: "poorly", label: "Poorly" },
];

export function MoodCheckInForm({
  initialCheckIns,
  todayKey,
  initialMood = null,
  aiAssistantConsent,
  dbConfigured,
}: MoodCheckInFormProps) {
  const router = useRouter();
  const moodGridRef = useRef<HTMLDivElement>(null);

  const [checkIns, setCheckIns] = useState<MoodCheckInRecord[]>(initialCheckIns);
  const initialEntry =
    initialCheckIns.find((entry) => entry.dateKey === todayKey) ?? null;

  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [mood, setMood] = useState<MoodType | null>(
    initialEntry?.mood ?? initialMood ?? null
  );
  const [mentalDemand, setMentalDemand] = useState<MentalDemandLevel | null>(
    initialEntry?.mentalDemand ?? null
  );
  const [energyLabel, setEnergyLabel] = useState<EnergyLabelLevel | null>(
    initialEntry?.energyLabel ?? null
  );
  const [sleepQualityLabel, setSleepQualityLabel] =
    useState<SleepQualityLabel | null>(
      initialEntry?.sleepQualityLabel ?? null
    );
  const [tags, setTags] = useState<string[]>(initialEntry?.tags ?? []);
  const [customTag, setCustomTag] = useState("");
  const [notes, setNotes] = useState(initialEntry?.notes ?? "");

  const [saving, setSaving] = useState(false);
  const [justSavedEntry, setJustSavedEntry] =
    useState<MoodCheckInRecord | null>(initialEntry);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [calendarMonth, setCalendarMonth] = useState(() => {
    const [year, month] = todayKey.split("-").map(Number);
    return { year: year || 2026, month: (month || 1) - 1 };
  });

  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{
    text: string;
    notice: string;
  } | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Subtle GSAP highlight animation when mood changes
  useEffect(() => {
    if (!mood || !moodGridRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const selectedEl = moodGridRef.current.querySelector(
      `[data-mood="${mood}"]`
    );
    if (!selectedEl) return;

    gsap.fromTo(
      selectedEl,
      { scale: 0.96 },
      { scale: 1.03, duration: 0.22, ease: "power2.out", yoyo: true, repeat: 1 }
    );
  }, [mood]);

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
      setMentalDemand(entry.mentalDemand ?? null);
      setEnergyLabel(entry.energyLabel ?? null);
      setSleepQualityLabel(entry.sleepQualityLabel ?? null);
      setTags(entry.tags);
      setNotes(entry.notes);
      setJustSavedEntry(entry);
    } else {
      setMood(null);
      setMentalDemand(null);
      setEnergyLabel(null);
      setSleepQualityLabel(null);
      setTags([]);
      setNotes("");
      setJustSavedEntry(null);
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
        text: "Please select how you are feeling today before saving.",
      });
      return;
    }

    const stressLevel =
      DEMAND_OPTIONS.find((item) => item.value === mentalDemand)?.stressScore ??
      3;
    const energyLevel =
      ENERGY_OPTIONS.find((item) => item.value === energyLabel)?.energyScore ??
      3;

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
          mentalDemand,
          energyLabel,
          sleepQualityLabel,
          selectedActivities: existingForSelectedDate?.selectedActivities ?? [],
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
      setJustSavedEntry(saved);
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

  const handleStartActivity = async (activityKey: string, href: string) => {
    const targetEntry = existingForSelectedDate ?? justSavedEntry;
    if (targetEntry && dbConfigured) {
      const nextActivities = Array.from(
        new Set([...(targetEntry.selectedActivities ?? []), activityKey])
      );
      try {
        const res = await fetch(
          `/api/mentalwellbeing/check-ins/${targetEntry.id}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ selectedActivities: nextActivities }),
          }
        );
        if (res.ok) {
          const json = (await res.json()) as {
            success: boolean;
            data?: MoodCheckInRecord;
          };
          if (json.success && json.data) {
            setCheckIns((prev) =>
              prev.map((item) =>
                item.id === json.data!.id ? json.data! : item
              )
            );
          }
        }
      } catch {
        // Navigate smoothly even if tracking fails.
      }
    }
    router.push(href);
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
        setMentalDemand(null);
        setEnergyLabel(null);
        setSleepQualityLabel(null);
        setTags([]);
        setNotes("");
        setJustSavedEntry(null);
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
        { method: "POST" }
      );
      const payload = (await response.json()) as {
        success: boolean;
        data?: { suggestion: string; notice: string };
        message?: string;
      };

      if (!response.ok || !payload.success || !payload.data) {
        setAiError(payload.message ?? "Unable to load suggestions right now.");
        return;
      }

      setAiSuggestion({
        text: payload.data.suggestion,
        notice: payload.data.notice,
      });
    } catch {
      setAiError("Network error while reaching the suggestions service.");
    } finally {
      setAiLoading(false);
    }
  };

  const recommendedActivities = useMemo(
    () =>
      getRecommendedActivities({
        mood: justSavedEntry?.mood ?? mood,
        mentalDemand: justSavedEntry?.mentalDemand ?? mentalDemand,
        energyLabel: justSavedEntry?.energyLabel ?? energyLabel,
        sleepQualityLabel:
          justSavedEntry?.sleepQualityLabel ?? sleepQualityLabel,
      }),
    [
      justSavedEntry,
      mood,
      mentalDemand,
      energyLabel,
      sleepQualityLabel,
    ]
  );

  const streakDays = useMemo(
    () =>
      calculateCheckInStreak(
        checkIns.map((entry) => entry.dateKey),
        todayKey
      ),
    [checkIns, todayKey]
  );

  const weeklyChartData = useMemo(() => {
    const keys = buildDateRangeKeys(todayKey, 7);
    return keys
      .filter((key) => checkInByDate.has(key))
      .map((key) => {
        const entry = checkInByDate.get(key)!;
        return {
          dateKey: key,
          label: formatShortDateLabel(key),
          moodScore: MOOD_SCORE_MAP[entry.mood],
          energyLevel: entry.energyLevel,
        };
      });
  }, [checkInByDate, todayKey]);

  const moodDistributionData = useMemo(() => {
    const counts: Record<string, number> = {
      Happy: 0,
      Calm: 0,
      Sad: 0,
      Overwhelmed: 0,
      Anxious: 0,
    };
    for (const entry of checkIns) {
      if (entry.mood === "happy") counts.Happy += 1;
      else if (entry.mood === "calm") counts.Calm += 1;
      else if (entry.mood === "sad") counts.Sad += 1;
      else if (entry.mood === "overwhelmed" || entry.mood === "stressed") {
        counts.Overwhelmed += 1;
      } else if (entry.mood === "anxious") counts.Anxious += 1;
    }
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [checkIns]);

  const sleepSummaryCounts = useMemo(() => {
    const counts = { well: 0, average: 0, poorly: 0 };
    for (const entry of checkIns) {
      if (entry.sleepQualityLabel) counts[entry.sleepQualityLabel] += 1;
    }
    return counts;
  }, [checkIns]);

  const topSelectedActivities = useMemo(() => {
    const freq = new Map<string, number>();
    for (const entry of checkIns) {
      for (const act of entry.selectedActivities ?? []) {
        freq.set(act, (freq.get(act) ?? 0) + 1);
      }
    }
    return Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
  }, [checkIns]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(
      Date.UTC(calendarMonth.year, calendarMonth.month, 1)
    );
    const startWeekday = firstDay.getUTCDay();
    const daysInMonth = new Date(
      Date.UTC(calendarMonth.year, calendarMonth.month + 1, 0)
    ).getUTCDate();

    const cells: Array<{ dateKey: string; day: number } | null> = [];
    for (let i = 0; i < startWeekday; i += 1) cells.push(null);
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

  const activeMoodMeta = HERMIND_MOOD_CARDS.find(
    (c) => c.value === (justSavedEntry?.mood ?? mood)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#ECCBD9] bg-white/85 px-3 py-1 text-xs font-medium text-[#7C4C6A]">
            <SmilePlus className="h-3.5 w-3.5 text-[#C45D8B]" />
            HERMind &middot; Today&apos;s Mood &amp; Stress Relief Tracker
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#3E2245]">
            How are you feeling today?
          </h1>
          <p className="text-sm text-[#6E5673] max-w-2xl leading-relaxed">
            Check in with your mood, share optional context about your day, and
            explore gentle stress-relief activities tailored to you.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#EFD6C4] bg-[#FFF4EC] px-3.5 py-1.5 text-xs font-semibold text-[#945C36]">
            <Flame className="h-3.5 w-3.5 text-[#CC7744]" />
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
          check-ins.
        </div>
      )}

      {/* 1 & 2. Mood Selection + Understand the User's Day + 5. Personalized Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-7 rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-7 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3E2EC] pb-4">
            <h2 className="font-display text-xl font-semibold text-[#3E2245]">
              1. How are you feeling today?
            </h2>
            <input
              type="date"
              max={todayKey}
              value={selectedDateKey}
              onChange={(e) => loadDateIntoForm(e.target.value)}
              aria-label="Check-in date"
              className="rounded-xl border border-[#E5CFE0] bg-[#FFFAFC] px-3 py-1.5 text-xs text-[#3E2245]"
            />
          </div>

          {/* 5 Attractive Emoji Cards */}
          <div
            ref={moodGridRef}
            className="grid grid-cols-2 sm:grid-cols-5 gap-2.5"
          >
            {HERMIND_MOOD_CARDS.map((card) => {
              const selected = mood === card.value;
              return (
                <button
                  key={card.value}
                  type="button"
                  data-mood={card.value}
                  aria-pressed={selected}
                  onClick={() => setMood(card.value)}
                  className={`flex flex-col items-center justify-center rounded-2xl border px-3 py-4 text-center transition-all cursor-pointer ${
                    card.chipClass
                  } ${selected ? card.activeClass : "hover:-translate-y-0.5"}`}
                >
                  <span className="text-3xl leading-none" aria-hidden="true">
                    {card.emoji}
                  </span>
                  <span className="mt-2 text-xs font-semibold">
                    {card.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 2. Understand the User's Day (Optional) */}
          <div className="space-y-4 rounded-2xl border border-[#F2E2EC] bg-[#FFFAFC] p-4 sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#8B6D90]">
              2. Understand Your Day (Optional)
            </p>

            {/* Mental demand */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#3E2245]">
                How mentally demanding was your day?
              </p>
              <div className="flex flex-wrap gap-2">
                {DEMAND_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={mentalDemand === opt.value}
                    onClick={() =>
                      setMentalDemand(
                        mentalDemand === opt.value ? null : opt.value
                      )
                    }
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                      mentalDemand === opt.value
                        ? "border-[#9E6BB8] bg-[#9E6BB8] text-white"
                        : "border-[#E6CFE0] bg-white text-[#5E3868] hover:bg-[#FCEFF5]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Energy */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#3E2245]">
                How is your energy?
              </p>
              <div className="flex flex-wrap gap-2">
                {ENERGY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={energyLabel === opt.value}
                    onClick={() =>
                      setEnergyLabel(
                        energyLabel === opt.value ? null : opt.value
                      )
                    }
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                      energyLabel === opt.value
                        ? "border-[#9E6BB8] bg-[#9E6BB8] text-white"
                        : "border-[#E6CFE0] bg-white text-[#5E3868] hover:bg-[#FCEFF5]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sleep */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#3E2245]">
                How well did you sleep?
              </p>
              <div className="flex flex-wrap gap-2">
                {SLEEP_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={sleepQualityLabel === opt.value}
                    onClick={() =>
                      setSleepQualityLabel(
                        sleepQualityLabel === opt.value ? null : opt.value
                      )
                    }
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                      sleepQualityLabel === opt.value
                        ? "border-[#9E6BB8] bg-[#9E6BB8] text-white"
                        : "border-[#E6CFE0] bg-white text-[#5E3868] hover:bg-[#FCEFF5]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Emotion tags */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#3E2245]">
              Optional emotion tags ({tags.length}/8)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {EMOTION_TAG_SUGGESTIONS.slice(0, 6).map((tag) => {
                const active = tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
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
            <div className="flex gap-2">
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
                className="flex-1 rounded-xl border border-[#E7D3E1] bg-white px-3 py-1.5 text-xs text-[#3E2245]"
              />
              <button
                type="button"
                onClick={handleAddCustomTag}
                className="inline-flex items-center gap-1 rounded-xl border border-[#DFC7DA] bg-[#FAF2F8] px-3 py-1.5 text-xs font-semibold text-[#643A70] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </div>

          <textarea
            rows={2}
            maxLength={1000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional private reflection notes..."
            aria-label="Optional reflection notes"
            className="w-full rounded-2xl border border-[#E7D3E1] bg-[#FFFAFC] px-4 py-2.5 text-sm text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#B678C4] focus:outline-none"
          />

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
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_rgba(158,107,184,0.65)] hover:opacity-95 disabled:opacity-60 transition cursor-pointer"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {existingForSelectedDate ? "Update Check-In" : "Save Today's Check-In"}
          </button>
        </form>

        {/* Right column: Personalized Wellness Summary + Groq AI */}
        <div className="xl:col-span-5 space-y-5">
          <section
            aria-label="Personalized wellness summary"
            className="rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-[#3E2245]">
              Personalized Wellness Summary
            </h2>
            <p className="text-[11px] text-[#7E6484] leading-relaxed">
              Based on your self-reported indicators—not a medical diagnosis.
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-[#F0DCE6] bg-[#FCF6FA] p-3">
                <p className="text-[10px] font-medium text-[#7D6182]">
                  Today&apos;s Mood
                </p>
                <p className="mt-0.5 font-display text-base font-semibold text-[#3E2245]">
                  {activeMoodMeta
                    ? `${activeMoodMeta.emoji} ${activeMoodMeta.label}`
                    : "Not selected"}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E6D6EE] bg-[#F8F1FC] p-3">
                <p className="text-[10px] font-medium text-[#7D6182]">
                  Mental Energy
                </p>
                <p className="mt-0.5 font-display text-base font-semibold capitalize text-[#3E2245]">
                  {justSavedEntry?.energyLabel ?? energyLabel ?? "—"}
                </p>
              </div>
              <div className="rounded-2xl border border-[#F2D2DF] bg-[#FEF4F8] p-3">
                <p className="text-[10px] font-medium text-[#7D6182]">
                  Sleep Quality
                </p>
                <p className="mt-0.5 font-display text-base font-semibold capitalize text-[#3E2245]">
                  {justSavedEntry?.sleepQualityLabel ?? sleepQualityLabel ?? "—"}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E5D7EF] bg-[#F9F4FD] p-3">
                <p className="text-[10px] font-medium text-[#7D6182]">
                  Mental Workload
                </p>
                <p className="mt-0.5 font-display text-base font-semibold capitalize text-[#3E2245]">
                  {(justSavedEntry?.mentalDemand ?? mentalDemand)?.replace("-", " ") ?? "—"}
                </p>
              </div>
            </div>

            {/* Mood-Based Stress Relief Recommendations */}
            <div className="space-y-2 pt-1">
              <p className="text-xs font-semibold text-[#3E2245]">
                Recommended Stress-Relief Activities
              </p>
              <div className="space-y-2">
                {recommendedActivities.map((rec) => (
                  <button
                    key={rec.label}
                    type="button"
                    onClick={() => void handleStartActivity(rec.key, rec.href)}
                    className="w-full flex items-center justify-between gap-2 rounded-2xl border border-[#EAD5E9] bg-[#FFFAFC] px-3.5 py-2.5 text-left hover:bg-[#F7ECF9] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#3E2245]">
                        {rec.label}
                      </p>
                      <p className="text-[11px] text-[#735A7A] truncate">
                        {rec.reason}
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#9E6BB8]" />
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Optional Groq AI Tips */}
          <section className="rounded-[1.75rem] border border-[#E7D3EF] bg-gradient-to-br from-[#FBF5FE] via-white to-[#FDF1F7] p-5 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-3">
            <h2 className="font-display text-base font-semibold text-[#3E2245] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#B463A0]" />
              Optional AI Self-Care Tips
            </h2>
            {!aiAssistantConsent ? (
              <p className="text-xs text-[#64466B]">
                Enable <strong>AI Assistant Consent</strong> in{" "}
                <Link href="/complete-profile" className="underline font-semibold">
                  Profile
                </Link>{" "}
                to request Groq-powered tips.
              </p>
            ) : (
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={handleGetAiSuggestions}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#9E6BB8] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#8654A0] disabled:opacity-60 cursor-pointer"
                >
                  {aiLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  Get Gentle Suggestions
                </button>
                {aiError && <p className="text-xs text-[#942E50]">{aiError}</p>}
                {aiSuggestion && (
                  <div className="rounded-2xl border border-[#E8D5EB] bg-white p-3.5 text-xs text-[#43264B] whitespace-pre-line leading-relaxed">
                    {aiSuggestion.text}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* 4. Interactive Stress Relief Activity Cards */}
      <section aria-label="Stress relief activity cards" className="space-y-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#3E2245]">
            Stress Relief Activities
          </h2>
          <p className="text-xs text-[#735A7A]">
            Choose any calming activity below to start right away.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {STRESS_RELIEF_ACTIVITIES.map((act) => (
            <article
              key={act.key}
              className={`flex flex-col rounded-[1.5rem] border p-3.5 shadow-[0_10px_24px_-18px_rgba(75,42,82,0.18)] ${act.accentClass}`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/80 bg-white">
                <Image
                  src={act.imagePath}
                  alt={act.name}
                  fill
                  sizes="(max-width: 1024px) 50vw, 220px"
                  className="object-cover"
                />
                <span className="absolute right-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-[#5A3463]">
                  {act.duration}
                </span>
              </div>

              <div className="pt-3 flex-1 flex flex-col">
                <h3 className="font-display text-base font-semibold text-[#3E2245]">
                  <span aria-hidden="true" className="mr-1.5">
                    {act.emoji}
                  </span>
                  {act.name}
                </h3>
                <p className="mt-1 text-[11px] text-[#664B6C] leading-relaxed">
                  {act.shortDescription}
                </p>

                <button
                  type="button"
                  onClick={() => void handleStartActivity(act.key, act.href)}
                  className="mt-auto pt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#9E6BB8] px-3 py-2 text-xs font-semibold text-white hover:bg-[#8654A0] transition-colors cursor-pointer"
                >
                  Start Activity
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6. Weekly Mood Insights + Distribution + Calendar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section
          aria-label="Weekly mood insights"
          className="xl:col-span-7 rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-5"
        >
          <div>
            <h2 className="font-display text-lg font-semibold text-[#3E2245] flex items-center gap-2">
              <TrendingUp className="h-4.5 w-4.5 text-[#9C65B3]" />
              Weekly Mood &amp; Energy Insights
            </h2>
            <p className="text-xs text-[#7E6484]">
              Real saved check-ins from the last 7 days, plus mood distribution
              and sleep patterns.
            </p>
          </div>

          {weeklyChartData.length === 0 ? (
            <EmptyState
              icon={<TrendingUp className="h-5 w-5" />}
              title="No weekly mood data yet"
              description="Save today's check-in above to start building your weekly mood and energy chart."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="h-52 w-full">
                <p className="text-xs font-semibold text-[#5E387B] mb-1.5">
                  Weekly Mood &amp; Energy
                </p>
                <ResponsiveContainer width="100%" height="90%">
                  <AreaChart
                    data={weeklyChartData}
                    margin={{ top: 6, right: 8, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1E1EC" />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 10, fill: "#7C6082" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[1, 5]}
                      ticks={[1, 2, 3, 4, 5]}
                      tick={{ fontSize: 10, fill: "#7C6082" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="moodScore"
                      name="Mood"
                      stroke="#9859B0"
                      fill="#EBD6F3"
                    />
                    <Area
                      type="monotone"
                      dataKey="energyLevel"
                      name="Energy"
                      stroke="#5C8F70"
                      fillOpacity={0}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="h-52 w-full">
                <p className="text-xs font-semibold text-[#A44E79] mb-1.5">
                  Mood Distribution
                </p>
                <ResponsiveContainer width="100%" height="90%">
                  <BarChart
                    data={moodDistributionData}
                    margin={{ top: 6, right: 8, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1E1EC" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 9, fill: "#7C6082" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 10, fill: "#7C6082" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip />
                    <Bar
                      dataKey="count"
                      name="Check-ins"
                      fill="#D173A0"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Sleep patterns + most frequently selected activities */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="rounded-2xl border border-[#EFE0EA] bg-[#FFFAFC] p-3.5">
              <p className="text-xs font-semibold text-[#3E2245]">
                Sleep Pattern Summary
              </p>
              <p className="mt-1 text-xs text-[#6E5673]">
                Well: <strong>{sleepSummaryCounts.well}</strong> &middot;
                Average: <strong>{sleepSummaryCounts.average}</strong> &middot;
                Poorly: <strong>{sleepSummaryCounts.poorly}</strong>
              </p>
            </div>
            <div className="rounded-2xl border border-[#EFE0EA] bg-[#FFFAFC] p-3.5">
              <p className="text-xs font-semibold text-[#3E2245]">
                Top Stress-Relief Activities
              </p>
              <p className="mt-1 text-xs text-[#6E5673]">
                {topSelectedActivities.length === 0
                  ? "Start an activity card above to track favorites."
                  : topSelectedActivities
                      .map(([name, cnt]) => `${name} (${cnt}×)`)
                      .join(" · ")}
              </p>
            </div>
          </div>
        </section>

        {/* Mood Calendar */}
        <section
          aria-label="Mood calendar"
          className="xl:col-span-5 rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#3E2245] flex items-center gap-2">
              <CalendarDays className="h-4.5 w-4.5 text-[#C4628D]" />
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
              if (!cell) return <div key={`empty-${index}`} className="h-10" />;
              const entry = checkInByDate.get(cell.dateKey);
              const meta = entry
                ? HERMIND_MOOD_CARDS.find((c) => c.value === entry.mood)
                : null;
              const isSelected = selectedDateKey === cell.dateKey;
              const isFuture = cell.dateKey > todayKey;

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  disabled={isFuture}
                  onClick={() => loadDateIntoForm(cell.dateKey)}
                  className={`h-10 rounded-xl border text-xs font-medium flex flex-col items-center justify-center transition cursor-pointer disabled:opacity-40 ${
                    isSelected
                      ? "border-[#9F6DB5] ring-2 ring-[#DFC2EB] bg-[#F7ECFB]"
                      : meta
                        ? meta.chipClass
                        : "border-[#F2E3EC] bg-[#FFFCFE] text-[#6E5673] hover:bg-[#FCEFF5]"
                  }`}
                >
                  <span className="text-[10px] leading-none">{cell.day}</span>
                  {meta && (
                    <span className="text-[11px] leading-none mt-0.5">
                      {meta.emoji}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Previous Mood Entries */}
      <section className="rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-4">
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
            {checkIns.slice(0, 10).map((entry) => {
              const meta = HERMIND_MOOD_CARDS.find(
                (item) => item.value === entry.mood
              );
              return (
                <article
                  key={entry.id}
                  className="rounded-2xl border border-[#F0DCE6] bg-[#FFFAFC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          meta?.chipClass ?? ""
                        }`}
                      >
                        {meta?.emoji ?? "😌"} {meta?.label ?? entry.mood}
                      </span>
                      <span className="text-xs font-semibold text-[#3E2245]">
                        {entry.dateKey}
                      </span>
                    </div>
                    {entry.notes && (
                      <p className="text-xs text-[#644B6A]">{entry.notes}</p>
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
                        className="inline-flex items-center gap-1 rounded-full bg-[#C94D73] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#AE3B5F] cursor-pointer"
                      >
                        {deletingId === entry.id && (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        )}
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(entry.id)}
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
