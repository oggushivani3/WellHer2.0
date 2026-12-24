"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { CheckCircle2, Pause, Play, Square, X } from "lucide-react";
import type { MeditationSessionDefinition } from "@/types/mentalWellbeing";

interface MeditationPlayerProps {
  session: MeditationSessionDefinition;
  onClose: () => void;
  onComplete: (payload: {
    category: "meditation";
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

export function MeditationPlayer({
  session,
  onClose,
  onComplete,
}: MeditationPlayerProps) {
  const totalSeconds = session.durationMinutes * 60;
  const [remaining, setRemaining] = useState(totalSeconds);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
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
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, remaining]);

  const elapsed = totalSeconds - remaining;
  const progress = Math.round((elapsed / totalSeconds) * 100);
  const activeStepIndex = Math.min(
    session.steps.length - 1,
    Math.floor((elapsed / totalSeconds) * session.steps.length)
  );

  const handleStop = () => {
    setRunning(false);
    setRemaining(totalSeconds);
    setFinished(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onComplete({
        category: "meditation",
        practiceKey: session.key,
        title: session.title,
        durationMinutes: session.durationMinutes,
      });
      setFinished(true);
      setRunning(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="meditation-player-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1A33]/45 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-xl rounded-[2rem] border border-[#ECCEE0] bg-white overflow-hidden shadow-[0_28px_60px_-20px_rgba(46,26,51,0.35)]">
        <div className="relative h-44 w-full bg-[#FBEFF5]">
          <Image
            src={session.imagePath}
            alt={session.title}
            fill
            sizes="580px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#3E2245]/60 via-transparent to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close meditation player"
            className="absolute right-4 top-4 h-9 w-9 rounded-full bg-white/90 text-[#4B2A52] flex items-center justify-center hover:bg-white cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
          <div className="absolute left-5 bottom-4 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-wider opacity-90">
              {session.category} &middot; {session.durationMinutes} min
            </p>
            <h2
              id="meditation-player-title"
              className="font-display text-2xl font-semibold"
            >
              {session.title}
            </h2>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {finished ? (
            <div className="text-center space-y-4 py-4">
              <div className="mx-auto h-14 w-14 rounded-full bg-[#EDF7F0] border border-[#C5E0CE] flex items-center justify-center text-[#3D7A54]">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#3E2245]">
                  Session Complete
                </h3>
                <p className="text-sm text-[#6E5673] mt-1">
                  Thank you for taking {session.durationMinutes} calm minutes for
                  yourself.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className="rounded-full bg-[#9E6BB8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#8654A0] cursor-pointer disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save to History"}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-[#E2CCE0] bg-white px-5 py-2.5 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center space-y-2">
                <p className="font-display text-5xl font-semibold text-[#3E2245] tabular-nums">
                  {formatClock(remaining)}
                </p>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F3E4F0]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#DF82AE] to-[#9E6BB8] transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#8B6D90]">
                  {progress}% complete &middot; Silent guided timer (no autoplay
                  audio)
                </p>
              </div>

              <div className="rounded-2xl border border-[#EFE0EA] bg-[#FCF6FA] p-4 space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9A68B0]">
                  Step {activeStepIndex + 1} of {session.steps.length}
                </p>
                <p className="text-sm text-[#4B2A52] leading-relaxed">
                  {session.steps[activeStepIndex]}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setRunning((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#9E6BB8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#8654A0] cursor-pointer"
                >
                  {running ? (
                    <>
                      <Pause className="h-4 w-4" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      {elapsed > 0 ? "Resume" : "Start"}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleStop}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC7E2] bg-white px-4 py-2.5 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] cursor-pointer"
                >
                  <Square className="h-3.5 w-3.5" />
                  Stop
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C6E0D0] bg-[#EFF8F2] px-4 py-2.5 text-xs font-semibold text-[#2E6243] hover:bg-[#E2F2E8] cursor-pointer disabled:opacity-60"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {saving ? "Saving..." : "Finish & Log"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
