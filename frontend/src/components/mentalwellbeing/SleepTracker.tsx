"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlarmClock,
  Moon,
  MoonStar,
  RotateCcw,
  Sparkles,
  Sun,
  Sunrise,
} from "lucide-react";
import type { SleepRecord } from "@/types/mentalWellbeing";

interface SleepTrackerProps {
  initialRecords: SleepRecord[];
  todayKey: string;
  dbConfigured: boolean;
}

type CalculatorMode = "wake" | "bed" | "now";

const FALL_ASLEEP_MINUTES = 15;

function minutesFromTime(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function minutesToTime(totalMinutes: number) {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function formatTime(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function formatCurrentTime(date: Date) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function SleepTracker({
  initialRecords,
  todayKey,
  dbConfigured,
}: SleepTrackerProps) {
  void initialRecords;
  void todayKey;
  void dbConfigured;

  const [mode, setMode] = useState<CalculatorMode>("wake");
  const [wakeTime, setWakeTime] = useState("06:30");
  const [bedTime, setBedTime] = useState("23:00");

  const currentTime = useMemo(() => formatCurrentTime(new Date()), []);

  const calculatedTimes = useMemo(() => {
    if (mode === "wake") {
      const wakeMinutes = minutesFromTime(wakeTime);
      return [6, 5, 4, 3].map((cycles) => {
        const minutes =
          wakeMinutes - FALL_ASLEEP_MINUTES - cycles * 90;
        return {
          cycles,
          time: minutesToTime(minutes),
          label: `${cycles * 1.5} hr sleep`,
        };
      });
    }

    if (mode === "bed") {
      const bedMinutes = minutesFromTime(bedTime);
      return [6, 5, 4, 3].map((cycles) => {
        const minutes =
          bedMinutes + FALL_ASLEEP_MINUTES + cycles * 90;
        return {
          cycles,
          time: minutesToTime(minutes),
          label: `${cycles * 1.5} hr sleep`,
        };
      });
    }

    const nowMinutes = minutesFromTime(formatCurrentTime(new Date()));
    return [6, 5, 4, 3].map((cycles) => {
      const minutes = nowMinutes + FALL_ASLEEP_MINUTES + cycles * 90;
      return {
        cycles,
        time: minutesToTime(minutes),
        label: `${cycles * 1.5} hr sleep`,
      };
    });
  }, [bedTime, mode, wakeTime]);

  const bestCycles = calculatedTimes[1];

  const resetCalculator = () => {
    setMode("wake");
    setWakeTime("06:30");
    setBedTime("23:00");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E2D2EE] bg-white/90 px-3 py-1 text-xs font-medium text-[#6B4A87]">
            <MoonStar className="h-3.5 w-3.5 text-[#8866AD]" aria-hidden="true" />
            HERMind &middot; Rest
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#40243D]">
            Smart Sleep Calculator
          </h1>
          <p className="text-sm text-[#786477] max-w-2xl leading-relaxed">
            Find a bedtime or wake-up time that follows 90-minute sleep cycles.
          </p>
        </div>

        <Link
          href="/mentalwellbeing"
          className="shrink-0 self-start sm:self-auto rounded-full border border-[#EADCEB] bg-white px-4 py-1.5 text-xs font-semibold text-[#5A3463] hover:bg-[#FFF5F8] transition-colors"
        >
          Back to Hub
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <section className="xl:col-span-7 rounded-[2rem] border border-[#EADCEB] bg-white p-5 sm:p-7 shadow-[0_16px_38px_-22px_rgba(64,36,61,0.28)]">
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#EADCEB] bg-[#FFF8FA] p-1.5">
            {([
              { id: "wake", label: "Wake up at", icon: Sunrise },
              { id: "bed", label: "Bedtime", icon: Moon },
              { id: "now", label: "Sleep now", icon: AlarmClock },
            ] as const).map((item) => {
              const Icon = item.icon;
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-semibold transition-all ${
                    active
                      ? "bg-gradient-to-r from-[#C978A5] to-[#A477BD] text-white shadow-[0_8px_18px_-12px_rgba(169,103,151,0.75)]"
                      : "text-[#786477] hover:bg-white"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {mode === "wake" && (
            <div className="mt-7">
              <label htmlFor="smart-wake-time" className="block text-sm font-semibold text-[#40243D]">
                What time do you want to wake up?
              </label>
              <input
                id="smart-wake-time"
                type="time"
                value={wakeTime}
                onChange={(event) => setWakeTime(event.target.value)}
                className="mt-3 w-full rounded-2xl border border-[#EADCEB] bg-[#FFF5F8] px-5 py-4 text-2xl font-semibold text-[#40243D] outline-none transition focus:border-[#C978A5] focus:ring-4 focus:ring-[#F2DEE8]"
              />
            </div>
          )}

          {mode === "bed" && (
            <div className="mt-7">
              <label htmlFor="smart-bed-time" className="block text-sm font-semibold text-[#40243D]">
                What time are you going to bed?
              </label>
              <input
                id="smart-bed-time"
                type="time"
                value={bedTime}
                onChange={(event) => setBedTime(event.target.value)}
                className="mt-3 w-full rounded-2xl border border-[#EADCEB] bg-[#FFF5F8] px-5 py-4 text-2xl font-semibold text-[#40243D] outline-none transition focus:border-[#C978A5] focus:ring-4 focus:ring-[#F2DEE8]"
              />
            </div>
          )}

          {mode === "now" && (
            <div className="mt-7 rounded-2xl border border-[#EADCEB] bg-[#FFF5F8] px-5 py-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#A477BD]">Right now</p>
              <p className="mt-1 font-display text-3xl font-semibold text-[#40243D]">
                {formatTime(currentTime)}
              </p>
              <p className="mt-1 text-xs text-[#786477]">
                We add 15 minutes for falling asleep, then 90-minute sleep cycles.
              </p>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between">
            <p className="text-xs font-semibold text-[#786477]">
              {mode === "wake"
                ? `For a ${formatTime(wakeTime)} wake-up`
                : mode === "bed"
                  ? `Starting at ${formatTime(bedTime)}`
                  : "Starting right now"}
            </p>
            <button
              type="button"
              onClick={resetCalculator}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A477BD] hover:text-[#40243D]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {calculatedTimes.map((item, index) => (
              <div
                key={item.cycles}
                className={`rounded-2xl border p-3.5 text-center ${
                  index === 1
                    ? "border-[#C978A5] bg-gradient-to-br from-[#FFF5F8] to-[#F7F0FC]"
                    : "border-[#EADCEB] bg-white"
                }`}
              >
                {index === 1 && (
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-[#C978A5]">
                    Recommended
                  </p>
                )}
                <p className="font-display text-xl sm:text-2xl font-semibold text-[#40243D]">
                  {formatTime(item.time)}
                </p>
                <p className="mt-1 text-[10px] text-[#786477]">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        <aside className="xl:col-span-5 relative overflow-hidden rounded-[2rem] border border-[#EADCEB] bg-gradient-to-br from-[#FFF5F8] via-white to-[#F7F0FC] p-5 sm:p-7 min-h-[390px]">
          <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#F1DCEB]/70 blur-2xl" />
          <div className="relative">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EADCEB] bg-white text-[#A477BD] shadow-sm">
              {mode === "wake" ? <Sunrise className="h-6 w-6" /> : <MoonStar className="h-6 w-6" />}
            </span>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#A477BD]">
              Your WellHer Rest Window
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#40243D]">
              {mode === "wake"
                ? formatTime(calculatedTimes[1].time)
                : mode === "bed"
                  ? formatTime(calculatedTimes[1].time)
                  : formatTime(bestCycles.time)}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#786477]">
              {mode === "wake"
                ? "An ideal bedtime based on complete sleep cycles and time to fall asleep."
                : mode === "bed"
                  ? "A wake-up time aligned with a likely end to a sleep cycle."
                  : "A refreshed wake-up time for about 7.5 hours of sleep."}
            </p>
          </div>


          <div className="absolute bottom-6 left-5 right-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#EADCEB] bg-white/80 p-3.5">
              <Sun className="h-4 w-4 text-[#C978A5]" />
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-[#A477BD]">Cycle length</p>
              <p className="mt-1 font-display text-lg font-semibold text-[#40243D]">90 minutes</p>
            </div>
            <div className="rounded-2xl border border-[#EADCEB] bg-white/80 p-3.5">
              <Sparkles className="h-4 w-4 text-[#A477BD]" />
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-[#A477BD]">Fall asleep</p>
              <p className="mt-1 font-display text-lg font-semibold text-[#40243D]">~15 minutes</p>
            </div>
          </div>
        </aside>
      </div>

      <section className="rounded-[1.75rem] border border-[#EADCEB] bg-gradient-to-r from-[#FFF5F8] to-[#F7F0FC] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <span className="h-10 w-10 shrink-0 rounded-2xl bg-white border border-[#EADCEB] flex items-center justify-center text-[#A477BD]">
            <Moon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold text-[#40243D]">Gentle sleep guidance</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#786477]">
              Sleep-cycle estimates are educational, not exact guarantees. Adults commonly need 7–9 hours,
              though individual needs vary. Keep a consistent routine and speak with a clinician if sleep
              problems persist.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
