"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  RotateCcw,
} from "lucide-react";

interface GroundingCardProps {
  onComplete?: () => Promise<void>;
}

const GROUNDING_STEPS = [
  {
    count: 5,
    sense: "Sight",
    prompt: "Notice 5 things you can see around you",
    guidance:
      "Let your eyes rest gently on five ordinary details in your space—a soft colour, light on a wall, or the texture of fabric.",
    placeholder: "Optional: jot down a few things you notice...",
  },
  {
    count: 4,
    sense: "Touch",
    prompt: "Notice 4 things you can physically feel",
    guidance:
      "Notice the weight of your feet on the floor, your hands resting in your lap, the temperature of the air, or your chair supporting you.",
    placeholder: "Optional: note 4 physical sensations...",
  },
  {
    count: 3,
    sense: "Sound",
    prompt: "Listen for 3 gentle sounds nearby or far away",
    guidance:
      "Simply observe three sounds without judging them—a distant hum, breeze outside, or the sound of your own breathing.",
    placeholder: "Optional: 3 sounds you hear...",
  },
  {
    count: 2,
    sense: "Smell",
    prompt: "Notice 2 scents in the air around you",
    guidance:
      "Take a quiet breath in through your nose and notice two subtle scents—soap, tea, fresh air, or simply neutral room air.",
    placeholder: "Optional: 2 scents you notice...",
  },
  {
    count: 1,
    sense: "Breath & Grounding",
    prompt: "Take 1 slow, kind breath right where you are",
    guidance:
      "Inhale gently, drop your shoulders, and exhale slowly. Remind yourself: right here, in this moment, you can take one small step at a time.",
    placeholder: "Optional: one calm anchor phrase for today...",
  },
] as const;

export function GroundingCard({ onComplete }: GroundingCardProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [notes, setNotes] = useState<string[]>(["", "", "", "", ""]);
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [logged, setLogged] = useState(false);

  const current = GROUNDING_STEPS[stepIndex];
  const progress = completed
    ? 100
    : Math.round(((stepIndex + 1) / GROUNDING_STEPS.length) * 100);

  const handleRestart = () => {
    setStepIndex(0);
    setNotes(["", "", "", "", ""]);
    setCompleted(false);
    setLogged(false);
  };

  const handleLogSession = async () => {
    if (!onComplete || logged) return;
    setSaving(true);
    try {
      await onComplete();
      setLogged(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-label="5-4-3-2-1 Grounding Exercise"
      className="rounded-[1.75rem] border border-[#E7D5EE] bg-gradient-to-br from-[#FBF5FE] via-white to-[#FDF1F7] p-5 sm:p-7 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#9A68B0] flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            Interactive Grounding Exercise
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#3E2245] mt-0.5">
            5-4-3-2-1 Sensory Walkthrough
          </h2>
        </div>

        <span className="rounded-full border border-[#E4D1EE] bg-white px-3 py-1 text-xs font-semibold text-[#643E80]">
          {completed
            ? "Complete"
            : `Step ${stepIndex + 1} of ${GROUNDING_STEPS.length}`}
        </span>
      </div>

      {/* Progress indicator */}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="h-2 w-full overflow-hidden rounded-full bg-[#F1E1EC]"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#DF82AE] to-[#9E6BB8] transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {completed ? (
        <div className="rounded-3xl border border-[#C7E0D0] bg-[#EFF8F2] p-6 text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-full bg-white border border-[#C5E0CE] flex items-center justify-center text-[#3D7A54]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="font-display text-xl font-semibold text-[#29543B]">
              Grounding Complete
            </h3>
            <p className="text-xs text-[#3C6D4F] leading-relaxed">
              You gently checked in with all five steps. Notice how your breath
              and shoulders feel right now.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            {onComplete && (
              <button
                type="button"
                disabled={saving || logged}
                onClick={handleLogSession}
                className="rounded-full bg-[#4F8564] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3F6F51] disabled:opacity-60 cursor-pointer"
              >
                {logged
                  ? "Session Logged"
                  : saving
                    ? "Saving..."
                    : "Log Grounding Session"}
              </button>
            )}
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#BBD6C5] bg-white px-4 py-2 text-xs font-semibold text-[#2E6243] hover:bg-[#F7FCF9] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Practice Again
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-[#EFE0EA] bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-3.5">
            <span className="h-12 w-12 shrink-0 rounded-2xl bg-gradient-to-br from-[#F9E3EE] to-[#EDE0F6] border border-[#E8CFE0] font-display text-2xl font-semibold text-[#643A78] flex items-center justify-center">
              {current.count}
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A68B0]">
                {current.sense}
              </p>
              <h3 className="font-display text-xl font-semibold text-[#3E2245]">
                {current.prompt}
              </h3>
            </div>
          </div>

          <p className="text-sm text-[#614768] leading-relaxed">
            {current.guidance}
          </p>

          <label className="block">
            <span className="sr-only">{current.prompt}</span>
            <input
              type="text"
              value={notes[stepIndex] ?? ""}
              onChange={(e) => {
                const next = [...notes];
                next[stepIndex] = e.target.value;
                setNotes(next);
              }}
              placeholder={current.placeholder}
              className="w-full rounded-2xl border border-[#E7D3E1] bg-[#FFFAFC] px-4 py-2.5 text-xs text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#9E6BB8] focus:outline-none"
            />
          </label>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
              className="inline-flex items-center gap-1 rounded-full border border-[#E2CCE0] bg-white px-4 py-2 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </button>

            <button
              type="button"
              onClick={() => {
                if (stepIndex === GROUNDING_STEPS.length - 1) {
                  setCompleted(true);
                } else {
                  setStepIndex((prev) => prev + 1);
                }
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#9E6BB8] px-5 py-2 text-xs font-semibold text-white hover:bg-[#8654A0] transition-colors cursor-pointer"
            >
              {stepIndex === GROUNDING_STEPS.length - 1 ? "Complete" : "Next"}
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
