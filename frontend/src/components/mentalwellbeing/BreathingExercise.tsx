"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { CheckCircle2, Pause, Play, RotateCcw, Wind } from "lucide-react";
import { BREATHING_PATTERNS } from "@/lib/mentalwellbeing/practicesData";

interface BreathingExerciseProps {
  onComplete?: (payload: {
    category: "breathing";
    practiceKey: string;
    title: string;
    durationMinutes: number;
  }) => Promise<void>;
}

type Stage = "Inhale" | "Hold" | "Exhale";

export function BreathingExercise({ onComplete }: BreathingExerciseProps) {
  const [patternKey, setPatternKey] = useState<string>(
    BREATHING_PATTERNS[0].key
  );
  const pattern =
    BREATHING_PATTERNS.find((item) => item.key === patternKey) ??
    BREATHING_PATTERNS[0];

  const totalCycles = 4;
  const cycleSeconds = pattern.inhaleSec + pattern.holdSec + pattern.exhaleSec;
  const totalSeconds = cycleSeconds * totalCycles;

  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);

  const circleRef = useRef<HTMLDivElement>(null);

  const positionInCycle = elapsed % cycleSeconds;
  let stage: Stage = "Inhale";
  let stageSecondsLeft = pattern.inhaleSec - positionInCycle;
  if (positionInCycle >= pattern.inhaleSec && positionInCycle < pattern.inhaleSec + pattern.holdSec) {
    stage = "Hold";
    stageSecondsLeft = pattern.inhaleSec + pattern.holdSec - positionInCycle;
  } else if (positionInCycle >= pattern.inhaleSec + pattern.holdSec) {
    stage = "Exhale";
    stageSecondsLeft = cycleSeconds - positionInCycle;
  }

  const currentCycle = Math.min(totalCycles, Math.floor(elapsed / cycleSeconds) + 1);
  const progress = Math.min(100, Math.round((elapsed / totalSeconds) * 100));

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= totalSeconds) {
          setRunning(false);
          setCompleted(true);
          return totalSeconds;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, totalSeconds]);

  // GSAP-animated breathing circle respecting prefers-reduced-motion.
  useEffect(() => {
    const circle = circleRef.current;
    if (!circle) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion) return;

    const targetScale = !running
      ? 1
      : stage === "Inhale"
        ? 1.28
        : stage === "Hold"
          ? 1.28
          : 0.92;

    const tween = gsap.to(circle, {
      scale: targetScale,
      duration: running ? 0.95 : 0.4,
      ease: "sine.inOut",
    });

    return () => {
      tween.kill();
    };
  }, [running, stage]);

  const handleReset = () => {
    setRunning(false);
    setElapsed(0);
    setCompleted(false);
  };

  const handleSelectPattern = (key: string) => {
    setPatternKey(key);
    setRunning(false);
    setElapsed(0);
    setCompleted(false);
  };

  const handleSaveSession = async () => {
    if (!onComplete) return;
    setSaving(true);
    try {
      await onComplete({
        category: "breathing",
        practiceKey: pattern.key,
        title: `Breathing: ${pattern.label}`,
        durationMinutes: Math.max(1, Math.round(totalSeconds / 60)),
      });
    } finally {
      setSaving(false);
    }
  };

  const stageInstruction =
    stage === "Inhale"
      ? "Breathe in slowly through your nose."
      : stage === "Hold"
        ? "Pause softly — keep shoulders relaxed."
        : "Exhale gently and let tension soften.";

  return (
    <section
      aria-label="Guided breathing exercise"
      className="rounded-[2rem] border border-[#EBD5E9] bg-gradient-to-br from-[#FBF4FD] via-white to-[#FDF1F7] p-6 sm:p-8 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#9A68B0] flex items-center gap-1.5">
            <Wind className="h-3.5 w-3.5" aria-hidden="true" />
            Animated Breathing Pacer
          </p>
          <h3 className="font-display text-2xl font-semibold text-[#3E2245] mt-0.5">
            Inhale &middot; Hold &middot; Exhale
          </h3>
          <p className="text-xs text-[#6E5673] mt-1">{pattern.description}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {BREATHING_PATTERNS.map((item) => {
            const active = item.key === patternKey;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelectPattern(item.key)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "border-[#9F6DB5] bg-[#9F6DB5] text-white"
                    : "border-[#E6CFE3] bg-white text-[#64426D] hover:bg-[#FCEFF5]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Breathing circle */}
      <div className="flex flex-col items-center justify-center py-6 gap-6">
        <div className="relative h-52 w-52 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[#F5E6F7]/70 border border-[#E7D0EE]"
          />
          <div
            ref={circleRef}
            className="relative h-36 w-36 rounded-full bg-gradient-to-br from-[#F4BBD4] via-[#E5C6EE] to-[#C8A7DE] shadow-[0_14px_34px_-12px_rgba(148,92,168,0.5)] flex flex-col items-center justify-center text-white text-center px-3"
          >
            <span className="text-xs font-semibold uppercase tracking-widest opacity-90">
              {completed ? "Done" : running ? stage : "Ready"}
            </span>
            <span className="font-display text-3xl font-semibold tabular-nums mt-0.5">
              {completed
                ? "✓"
                : running
                  ? stageSecondsLeft
                  : `${pattern.inhaleSec}-${pattern.holdSec}-${pattern.exhaleSec}`}
            </span>
          </div>
        </div>

        <div className="text-center space-y-1 max-w-sm">
          <p className="text-sm font-medium text-[#3E2245]">
            {completed
              ? "Four calm cycles complete."
              : running
                ? stageInstruction
                : "Press Start when you feel ready. No audio autoplays."}
          </p>
          <p className="text-xs text-[#84698B]">
            Cycle {currentCycle} of {totalCycles} &middot; {progress}% complete
          </p>
        </div>

        <div className="w-full max-w-md h-2 overflow-hidden rounded-full bg-[#F2E2F0]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#DF82AE] to-[#9E6BB8] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {!completed && (
            <button
              type="button"
              onClick={() => setRunning((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#9E6BB8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#8654A0] transition-colors cursor-pointer"
            >
              {running ? (
                <>
                  <Pause className="h-4 w-4" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  {elapsed > 0 ? "Resume" : "Start Breathing"}
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC7E2] bg-white px-4 py-2.5 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          {completed && onComplete && (
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveSession}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4F8564] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#3F6F51] cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Log Breathing Session"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
