"use client";

import Image from "next/image";
import { useState } from "react";
import { Clock, Headphones, Play } from "lucide-react";
import { MEDITATION_SESSIONS } from "@/lib/mentalwellbeing/practicesData";
import { BreathingExercise } from "@/components/mentalwellbeing/BreathingExercise";
import { MeditationPlayer } from "@/components/mentalwellbeing/MeditationPlayer";
import type { MeditationSessionDefinition } from "@/types/mentalWellbeing";

interface MeditationLibraryProps {
  onRecordSession: (payload: {
    category: "meditation" | "breathing";
    practiceKey: string;
    title: string;
    durationMinutes: number;
  }) => Promise<void>;
}

const CATEGORIES = [
  "all",
  "guided",
  "breathing",
  "mindfulness",
  "relaxation",
  "short",
] as const;

export function MeditationLibrary({ onRecordSession }: MeditationLibraryProps) {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("all");
  const [activeSession, setActiveSession] =
    useState<MeditationSessionDefinition | null>(null);

  const visibleSessions =
    category === "all"
      ? MEDITATION_SESSIONS
      : MEDITATION_SESSIONS.filter((item) => item.category === category);

  return (
    <div className="space-y-6">
      {/* Interactive GSAP Breathing Exercise */}
      <BreathingExercise onComplete={onRecordSession} />

      {/* Guided meditation library */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#3E2245] flex items-center gap-2">
              <Headphones
                className="h-5 w-5 text-[#9F6DB5]"
                aria-hidden="true"
              />
              Calming Meditation Library
            </h2>
            <p className="text-xs text-[#735A7A] mt-0.5">
              Choose a quiet guided timer — no audio autoplays.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((item) => {
              const active = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize transition cursor-pointer ${
                    active
                      ? "border-[#9F6DB5] bg-[#9F6DB5] text-white"
                      : "border-[#E6CFE3] bg-white text-[#64426D] hover:bg-[#FCEFF5]"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visibleSessions.map((session) => (
            <article
              key={session.key}
              className="flex flex-col rounded-[1.75rem] border border-[#F0DCE6] bg-white p-4 shadow-[0_10px_26px_-18px_rgba(75,42,82,0.2)] hover:border-[#D7B2DF] transition-all"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#F4E3EC] bg-[#FFF8FA]">
                <Image
                  src={session.imagePath}
                  alt={session.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 340px"
                  className="object-cover"
                />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 border border-[#ECD6E5] px-2.5 py-1 text-[11px] font-semibold text-[#5A3463]">
                  <Clock className="h-3 w-3 text-[#9D6DB3]" aria-hidden="true" />
                  {session.durationMinutes} min
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-[#F5EAF9]/95 border border-[#E2D0EC] px-2.5 py-1 text-[10px] font-semibold capitalize text-[#6E4082]">
                  {session.category}
                </span>
              </div>

              <div className="pt-4 flex-1 flex flex-col">
                <h3 className="font-display text-lg font-semibold text-[#3E2245]">
                  {session.title}
                </h3>
                <p className="mt-1.5 text-xs text-[#6E5673] leading-relaxed">
                  {session.description}
                </p>

                <div className="mt-auto pt-4">
                  <button
                    type="button"
                    onClick={() => setActiveSession(session)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#A876BB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#915EA5] transition-colors cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Start Session
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {activeSession && (
        <MeditationPlayer
          session={activeSession}
          onClose={() => setActiveSession(null)}
          onComplete={onRecordSession}
        />
      )}
    </div>
  );
}
