"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Flower2,
  Lightbulb,
  Play,
  Search,
} from "lucide-react";
import { YOGA_ASANAS } from "@/lib/mentalwellbeing/practicesData";
import { YogaDetail } from "@/components/mentalwellbeing/YogaDetail";
import { YogaPoseVisual } from "@/components/mentalwellbeing/YogaPoseVisual";
import { EmptyState } from "@/components/mentalwellbeing/EmptyState";
import type {
  PracticeSessionRecord,
  YogaAsanaDefinition,
  YogaDifficulty,
  YogaFocusTag,
} from "@/types/mentalWellbeing";

interface YogaLibraryProps {
  recentSessions: PracticeSessionRecord[];
  onRecordSession: (payload: {
    category: "yoga";
    practiceKey: string;
    title: string;
    durationMinutes: number;
  }) => Promise<void>;
}

const FOCUS_FILTERS: ReadonlyArray<{
  value: "all" | YogaFocusTag;
  label: string;
}> = [
  { value: "all", label: "All" },
  { value: "relaxation", label: "Relaxation" },
  { value: "gentle-stretching", label: "Gentle Stretching" },
  { value: "flexibility", label: "Flexibility" },
  { value: "sleep", label: "For Sleep" },
];

const DIFFICULTY_FILTERS: ReadonlyArray<{
  value: "all" | YogaDifficulty;
  label: string;
}> = [
  { value: "all", label: "All Levels" },
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

export function YogaLibrary({
  recentSessions,
  onRecordSession,
}: YogaLibraryProps) {
  const [search, setSearch] = useState("");
  const [focusFilter, setFocusFilter] = useState<"all" | YogaFocusTag>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<
    "all" | YogaDifficulty
  >("all");
  const [selected, setSelected] = useState<{
    asana: YogaAsanaDefinition;
    autoStart: boolean;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return YOGA_ASANAS.filter((asana) => {
      if (focusFilter !== "all" && !asana.focusTags.includes(focusFilter)) {
        return false;
      }
      if (difficultyFilter !== "all" && asana.difficulty !== difficultyFilter) {
        return false;
      }
      if (!q) return true;
      return (
        asana.name.toLowerCase().includes(q) ||
        asana.sanskritName.toLowerCase().includes(q) ||
        asana.shortDescription.toLowerCase().includes(q) ||
        asana.purpose.toLowerCase().includes(q)
      );
    });
  }, [search, focusFilter, difficultyFilter]);

  const yogaHistory = recentSessions.filter((item) => item.category === "yoga");

  return (
    <div className="space-y-6">
      {/* Header matching Yoga for You reference */}
      <div className="rounded-[2rem] border border-[#F0D8E5] bg-gradient-to-r from-[#FFF5F9] via-white to-[#F7EEFB] p-5 sm:p-6 shadow-[0_12px_30px_-20px_rgba(75,42,82,0.2)] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="h-12 w-12 shrink-0 rounded-2xl bg-[#FBE9F3] border border-[#EED0E1] flex items-center justify-center text-[#B969A4]">
              <Flower2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2245]">
                Yoga for You
              </h2>
              <p className="text-xs sm:text-sm text-[#7A5E81]">
                Find your flow. Feel your best with gentle, beginner-friendly
                asanas.
              </p>
            </div>
          </div>

          {/* Focus filter pills */}
          <div className="flex flex-wrap items-center gap-1 rounded-full border border-[#EBD6E5] bg-[#FAF1F8] p-1">
            {FOCUS_FILTERS.map((filter) => {
              const active = focusFilter === filter.value;
              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setFocusFilter(filter.value)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#A97ABA] text-white shadow-sm"
                      : "text-[#65446F] hover:bg-white/80"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search + difficulty filter */}
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B7EA0]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search yoga asanas (e.g. Balasana, Savasana, Child's Pose)..."
              aria-label="Search yoga asanas"
              className="w-full rounded-full border border-[#E9D4E2] bg-white py-2 pl-10 pr-4 text-sm text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#B678C4] focus:outline-none focus:ring-2 focus:ring-[#E5CCF0]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {DIFFICULTY_FILTERS.map((item) => {
              const active = difficultyFilter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setDifficultyFilter(item.value)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    active
                      ? "border-[#A97ABA] bg-[#F3E7FA] text-[#5B316E]"
                      : "border-[#E9D4E2] bg-white text-[#6D5174] hover:bg-[#FCEFF5]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Responsive image-card grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Flower2 className="h-5 w-5" />}
          title="No yoga poses match your filters"
          description="Try clearing your search text or selecting a different focus or level filter."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch("");
            setFocusFilter("all");
            setDifficultyFilter("all");
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((asana) => (
            <article
              key={asana.key}
              className="group flex flex-col rounded-[1.75rem] border border-[#F0DCE6] bg-white p-4 shadow-[0_10px_26px_-18px_rgba(75,42,82,0.2)] hover:border-[#D9B5DF] hover:shadow-[0_16px_34px_-18px_rgba(75,42,82,0.26)] transition-all"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#FFF8FA] border border-[#F6E8F0]">
                {asana.imagePath ? (
                  <Image
                    src={asana.imagePath}
                    alt={`${asana.name} (${asana.sanskritName})`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 340px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <YogaPoseVisual
                    poseKey={asana.key}
                    className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                )}
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 border border-[#ECD6E5] px-2.5 py-1 text-[11px] font-semibold text-[#5A3463] shadow-sm">
                  <Clock className="h-3 w-3 text-[#9D6DB3]" aria-hidden="true" />
                  {asana.durationMinutes} min
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-[#F5EAF9]/95 border border-[#E2D0EC] px-2.5 py-1 text-[10px] font-semibold capitalize text-[#6E4082]">
                  {asana.difficulty}
                </span>
              </div>

              <div className="pt-4 px-1 flex-1 flex flex-col">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-[#3E2245]">
                    {asana.name}
                  </h3>
                  <span className="text-[11px] text-[#8B6D90] shrink-0">
                    {asana.sanskritName}
                  </span>
                </div>

                <p className="mt-1.5 text-xs text-[#6E5673] leading-relaxed">
                  {asana.shortDescription}
                </p>

                <p className="mt-2 text-[11px] text-[#84628C] leading-relaxed">
                  {asana.purpose}
                </p>

                <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelected({ asana, autoStart: false })}
                    className="rounded-full border border-[#E5D0E3] bg-[#FFF9FC] px-3.5 py-2 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] transition-colors cursor-pointer"
                  >
                    View Details
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelected({ asana, autoStart: true })}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#B48AC3] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9C6EAD] transition-colors cursor-pointer"
                  >
                    Start
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Wellness Tip Footer Bar */}
      <div className="rounded-3xl border border-[#ECD6E5] bg-gradient-to-r from-[#FDF1F7] via-[#FBF5FC] to-[#F3EAF9] px-5 py-4 flex items-center gap-3.5">
        <span className="h-10 w-10 shrink-0 rounded-2xl bg-white border border-[#EBD5E5] flex items-center justify-center text-[#9F6DB5]">
          <Lightbulb className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold text-[#3E2245]">Wellness Tip</p>
          <p className="text-xs text-[#6B4E73] leading-relaxed">
            Even 5 quiet minutes of gentle stretching or seated breathing can
            help you pause and reset during a busy day.
          </p>
        </div>
      </div>

      {/* Completed yoga history */}
      <section className="rounded-3xl border border-[#F0DCE6] bg-white/95 p-5 space-y-3">
        <h3 className="font-display text-lg font-semibold text-[#3E2245]">
          Completed Yoga History
        </h3>
        {yogaHistory.length === 0 ? (
          <p className="text-xs text-[#7E6484]">
            No yoga practices logged yet. Open any pose and click{" "}
            <strong>Log Complete</strong> after practicing.
          </p>
        ) : (
          <ul className="space-y-2">
            {yogaHistory.slice(0, 8).map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F2E2EC] bg-[#FFFAFC] px-4 py-2.5 text-xs"
              >
                <span className="inline-flex items-center gap-2 font-medium text-[#3E2245]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#528A68]" />
                  {item.title}
                </span>
                <span className="text-[#84698B]">
                  {item.durationMinutes} min &middot;{" "}
                  {new Date(item.completedAt).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {selected && (
        <YogaDetail
          asana={selected.asana}
          autoStartTimer={selected.autoStart}
          onClose={() => setSelected(null)}
          onComplete={onRecordSession}
        />
      )}
    </div>
  );
}
