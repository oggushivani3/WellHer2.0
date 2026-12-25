"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Wind,
  X,
} from "lucide-react";
import type { YogaAsanaDefinition } from "@/types/mentalWellbeing";
import { YogaPoseVisual } from "@/components/mentalwellbeing/YogaPoseVisual";

interface YogaDetailProps {
  asana: YogaAsanaDefinition;
  autoStartTimer?: boolean;
  onClose: () => void;
  onComplete: (payload: {
    category: "yoga";
    practiceKey: string;
    title: string;
    durationMinutes: number;
  }) => Promise<void>;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function YogaDetail({
  asana,
  autoStartTimer = false,
  onClose,
  onComplete,
}: YogaDetailProps) {
  const totalSeconds = asana.durationMinutes * 60;
  const [remaining, setRemaining] = useState(totalSeconds);
  const [running, setRunning] = useState(autoStartTimer);
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  useEffect(() => {
    if (!running || remaining <= 0) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setCompleted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, remaining]);

  const progress = Math.round(((totalSeconds - remaining) / totalSeconds) * 100);

  const handleMarkComplete = async () => {
    setSaving(true);
    try {
      await onComplete({
        category: "yoga",
        practiceKey: asana.key,
        title: `${asana.name} (${asana.sanskritName})`,
        durationMinutes: asana.durationMinutes,
      });
      setCompleted(true);
      setRunning(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="yoga-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1A33]/45 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-[2rem] border border-[#ECCEE0] bg-white shadow-[0_28px_60px_-20px_rgba(46,26,51,0.35)]">
        {/* Sticky modal header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#F2E0EB] bg-white/95 backdrop-blur px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9A68B0]">
              {asana.difficulty} &middot; {asana.durationMinutes} min practice
            </p>
            <h2
              id="yoga-detail-title"
              className="font-display text-2xl font-semibold text-[#3E2245]"
            >
              {asana.name}{" "}
              <span className="text-base font-normal text-[#806386]">
                ({asana.sanskritName})
              </span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close yoga details"
            className="h-9 w-9 shrink-0 rounded-full border border-[#E6D0DF] bg-[#FFFAFC] flex items-center justify-center text-[#5A3463] hover:bg-[#FCEFF5] cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Top image + interactive timer */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
            <div className="md:col-span-6 relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[#F0DCE6] bg-[#FFF8FA]">
              {asana.imagePath ? (
                <Image
                  src={asana.imagePath}
                  alt={`${asana.name} (${asana.sanskritName})`}
                  fill
                  sizes="(max-width: 768px) 100vw, 420px"
                  className="object-cover"
                />
              ) : (
                <YogaPoseVisual poseKey={asana.key} className="w-full h-full" />
              )}
            </div>

            <div className="md:col-span-6 flex flex-col justify-between rounded-3xl border border-[#EAD5E9] bg-gradient-to-br from-[#FBF4FD] to-[#FDF1F7] p-5 space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#8F5EA7] flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Guided Practice Timer
                </p>
                <p className="text-xs text-[#6B4E73] leading-relaxed">
                  {asana.purpose}
                </p>
              </div>

              <div className="text-center py-2">
                <p className="font-display text-5xl font-semibold text-[#3E2245] tabular-nums">
                  {formatClock(remaining)}
                </p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/90 border border-[#EAD6E6]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {completed ? (
                <div className="rounded-2xl border border-[#C6E0D0] bg-[#EFF8F2] px-4 py-3 text-center text-xs font-semibold text-[#2E6243] flex items-center justify-center gap-2">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Session complete — nicely done taking this pause.
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRunning((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#9E6BB8] px-5 py-2 text-xs font-semibold text-white hover:bg-[#8654A0] transition-colors cursor-pointer"
                  >
                    {running ? (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" />
                        {remaining < totalSeconds ? "Resume" : "Start Timer"}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRunning(false);
                      setRemaining(totalSeconds);
                      setCompleted(false);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#DEC7E0] bg-white px-3.5 py-2 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleMarkComplete}
                    className="inline-flex items-center gap-1 rounded-full border border-[#C7DEC9] bg-[#F1F9F3] px-3.5 py-2 text-xs font-semibold text-[#336647] hover:bg-[#E4F3E8] cursor-pointer disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {saving ? "Saving..." : "Log Complete"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Step-by-step instructions */}
          <div className="rounded-3xl border border-[#F0DCE6] bg-[#FFFAFC] p-5 space-y-3">
            <h3 className="font-display text-lg font-semibold text-[#3E2245]">
              Step-by-Step Instructions
            </h3>
            <ol className="space-y-2.5">
              {asana.steps.map((step, index) => (
                <li key={step} className="flex items-start gap-3 text-sm text-[#573E5E]">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFE2F6] text-xs font-semibold text-[#6F4185]">
                    {index + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Breathing, Modifications, Safety */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-[#E5D5EF] bg-[#F8F1FC] p-4 space-y-1.5">
              <p className="text-xs font-semibold text-[#5E3879] flex items-center gap-1.5">
                <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                Breathing Guidance
              </p>
              <p className="text-xs text-[#644B73] leading-relaxed">
                {asana.breathingGuidance}
              </p>
            </div>

            <div className="rounded-2xl border border-[#D4E4DA] bg-[#F2F9F4] p-4 space-y-1.5">
              <p className="text-xs font-semibold text-[#346447] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Beginner Modifications
              </p>
              <ul className="space-y-1 text-xs text-[#40644E] leading-relaxed list-disc list-inside">
                {asana.beginnerModifications.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#F0CCD9] bg-[#FDF1F5] p-4 space-y-1.5">
              <p className="text-xs font-semibold text-[#963659] flex items-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                Safety Precautions
              </p>
              <ul className="space-y-1 text-xs text-[#7D4056] leading-relaxed list-disc list-inside">
                {asana.safetyPrecautions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <p className="text-[11px] text-[#8B6D90] text-center">
            Gentle yoga supports mindful movement and relaxation. It is not a
            medical treatment—stop if anything causes discomfort.
          </p>
        </div>
      </div>
    </div>
  );
}
