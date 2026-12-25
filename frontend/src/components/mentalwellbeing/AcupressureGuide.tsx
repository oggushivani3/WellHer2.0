"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Hand,
  Lightbulb,
  Search,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { ACUPRESSURE_POINTS } from "@/lib/mentalwellbeing/practicesData";
import { ACUPRESSURE_SAFETY_DISCLAIMER } from "@/lib/mentalwellbeing/safety";
import { AcupressureDiagram } from "@/components/mentalwellbeing/AcupressureDiagram";
import { EmptyState } from "@/components/mentalwellbeing/EmptyState";
import type {
  AcupressurePointDefinition,
  AcupressureRegion,
} from "@/types/mentalWellbeing";

interface AcupressureGuideProps {
  onRecordSession?: (payload: {
    category: "acupressure";
    practiceKey: string;
    title: string;
    durationMinutes: number;
  }) => Promise<void>;
}

const REGIONS: ReadonlyArray<{
  value: "all" | AcupressureRegion;
  label: string;
}> = [
  { value: "all", label: "All Regions" },
  { value: "head", label: "Head" },
  { value: "hand", label: "Hand" },
  { value: "wrist", label: "Wrist" },
  { value: "arm", label: "Arm" },
  { value: "foot", label: "Foot" },
];

type GuideView = "points" | "how-to" | "safety";

export function AcupressureGuide({ onRecordSession }: AcupressureGuideProps) {
  const [view, setView] = useState<GuideView>("points");
  const [region, setRegion] = useState<"all" | AcupressureRegion>("all");
  const [search, setSearch] = useState("");
  const [selectedPoint, setSelectedPoint] =
    useState<AcupressurePointDefinition | null>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [loggedKey, setLoggedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedPoint) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedPoint(null);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [selectedPoint]);

  const filteredPoints = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ACUPRESSURE_POINTS.filter((point) => {
      if (region !== "all" && point.region !== region) return false;
      if (!q) return true;
      return (
        point.name.toLowerCase().includes(q) ||
        point.designation.toLowerCase().includes(q) ||
        point.shortLocation.toLowerCase().includes(q) ||
        point.traditionalContext.toLowerCase().includes(q) ||
        point.generalWellnessTags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [region, search]);

  const handleLogPause = async (point: AcupressurePointDefinition) => {
    if (!onRecordSession) return;
    setSavingKey(point.key);
    try {
      await onRecordSession({
        category: "acupressure",
        practiceKey: point.key,
        title: `Acupressure note: ${point.name} (${point.designation})`,
        durationMinutes: 2,
      });
      setLoggedKey(point.key);
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Editorial Hero matching Acupressure reference */}
      <div className="rounded-[2rem] border border-[#F0D8E5] bg-gradient-to-r from-[#FCECF4] via-[#FFF6FA] to-[#F4EAF9] p-5 sm:p-7 shadow-[0_14px_34px_-20px_rgba(75,42,82,0.2)] space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#ECCBD9] bg-white/85 px-3 py-1 text-[11px] font-semibold text-[#7E4D6B]">
              <Hand className="h-3.5 w-3.5 text-[#C26791]" aria-hidden="true" />
              Educational Guide &middot; Traditional Context Only
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#3E2245]">
              Acupressure Points Guide
            </h2>
            <p className="text-sm text-[#6E5673] leading-relaxed">
              Small points, mindful pauses. Explore commonly referenced body
              regions alongside clear educational diagrams and gentle safety
              guidance.
            </p>
          </div>

          {/* Segmented view tabs matching reference */}
          <div className="flex flex-wrap items-center gap-1 rounded-full border border-[#EBD5E3] bg-white/80 p-1 self-start">
            {(
              [
                { id: "points", label: "Key Points", icon: Sparkles },
                { id: "how-to", label: "How to Use", icon: BookOpen },
                { id: "safety", label: "Safety & Context", icon: ShieldAlert },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = view === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setView(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#9C6FB0] text-white shadow-sm"
                      : "text-[#63436D] hover:bg-[#FCEFF5]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Always-visible non-medical safety banner */}
        <div
          role="note"
          className="rounded-2xl border border-[#EFCCD9] bg-[#FFF8FB] px-4 py-3 text-xs text-[#6F3F57] flex items-start gap-2.5"
        >
          <ShieldAlert
            className="h-4 w-4 shrink-0 mt-0.5 text-[#AE4D72]"
            aria-hidden="true"
          />
          <p className="leading-relaxed">{ACUPRESSURE_SAFETY_DISCLAIMER}</p>
        </div>
      </div>

      {view === "points" && (
        <>
          {/* Search + body region filters */}
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B7EA0]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by point name, designation (e.g. PC6, LI4), or region..."
                aria-label="Search acupressure points"
                className="w-full rounded-full border border-[#E9D4E2] bg-white py-2 pl-10 pr-4 text-sm text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#B678C4] focus:outline-none focus:ring-2 focus:ring-[#E5CCF0]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {REGIONS.map((item) => {
                const active = region === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setRegion(item.value)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      active
                        ? "border-[#9C6FB0] bg-[#9C6FB0] text-white"
                        : "border-[#E9D4E2] bg-white text-[#64426D] hover:bg-[#FCEFF5]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredPoints.length === 0 ? (
            <EmptyState
              icon={<Hand className="h-5 w-5" />}
              title="No acupressure points match your search"
              description="Try another region filter or clear your search term."
              actionLabel="Show All Regions"
              onAction={() => {
                setRegion("all");
                setSearch("");
              }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredPoints.map((point) => (
                <article
                  key={point.key}
                  onClick={() => {
                    setSelectedPoint(point);
                    setLoggedKey(null);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedPoint(point);
                      setLoggedKey(null);
                    }
                  }}
                  className="flex flex-col rounded-[1.75rem] border border-[#F0DCE6] bg-white p-4 shadow-[0_10px_26px_-18px_rgba(75,42,82,0.2)] hover:border-[#D6B1DD] hover:shadow-[0_16px_32px_-18px_rgba(75,42,82,0.26)] transition-all cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B678C4]"
                >
                  <div className="flex items-start justify-between gap-2 pb-3">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#3E2245]">
                        {point.name}
                      </h3>
                      <p className="text-[11px] font-medium text-[#8B6D90]">
                        {point.designation} &middot; {point.shortLocation}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#F5EAF9] border border-[#E4D1EE] px-2.5 py-0.5 text-[10px] font-semibold capitalize text-[#6D4180] shrink-0">
                      {point.region}
                    </span>
                  </div>

                  <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#F4E3EC] bg-[#FFF8FA]">
                    <AcupressureDiagram pointKey={point.key} />
                  </div>

                  <p className="mt-3 text-xs text-[#6B5070] leading-relaxed">
                    {point.traditionalContext}
                  </p>

                  <div className="mt-auto pt-3 space-y-1.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8E6F93]">
                      Traditional Context Tags
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {point.generalWellnessTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-[#FCEEF5] border border-[#F0D6E4] px-2.5 py-0.5 text-[10px] font-medium text-[#7A3F60]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Bottom Quick Routine & Wellness Tip matching reference */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-3xl border border-[#EFD6E4] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-[#3E2245]">
                  Gentle Mindful Check-In Routine
                </h3>
                <span className="rounded-full bg-[#F5EAF9] px-3 py-1 text-[11px] font-semibold text-[#6D4180]">
                  3–5 min &middot; Light touch
                </span>
              </div>
              <ol className="space-y-2 text-xs text-[#5E4564]">
                <li className="flex items-center gap-2.5">
                  <span className="h-5 w-5 rounded-full bg-[#F4E6F8] text-[#6D4180] font-semibold flex items-center justify-center shrink-0">
                    1
                  </span>
                  Sit comfortably with relaxed shoulders and take 3 slow breaths.
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-5 w-5 rounded-full bg-[#F4E6F8] text-[#6D4180] font-semibold flex items-center justify-center shrink-0">
                    2
                  </span>
                  Rest a clean fingertip lightly on the Third Eye area (Yintang) for 30–60 seconds.
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-5 w-5 rounded-full bg-[#F4E6F8] text-[#6D4180] font-semibold flex items-center justify-center shrink-0">
                    3
                  </span>
                  Finish by pausing with gentle awareness at the inner wrist (PC6) while breathing calmly.
                </li>
              </ol>
            </div>

            <div className="lg:col-span-5 rounded-3xl border border-[#ECD6E5] bg-gradient-to-br from-[#FDF1F7] to-[#F4EAF9] p-5 flex flex-col justify-center gap-2">
              <span className="h-9 w-9 rounded-xl bg-white border border-[#EBD5E5] flex items-center justify-center text-[#9F6DB5]">
                <Lightbulb className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-lg font-semibold text-[#3E2245]">
                Wellness Tip
              </h3>
              <p className="text-xs text-[#6B4E73] leading-relaxed">
                Keep touch feather-light and unhurried—if any area feels sore,
                bruised, or uncomfortable, skip it completely and simply focus
                on slow, calm breathing.
              </p>
            </div>
          </div>
        </>
      )}

      {view === "how-to" && (
        <div className="rounded-[1.75rem] border border-[#EFD6E3] bg-white p-6 space-y-4">
          <h3 className="font-display text-2xl font-semibold text-[#3E2245]">
            How to Explore Acupressure Safely
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-[#5A4160]">
            {[
              {
                title: "1. Choose a calm setting",
                body: "Sit upright with supported arms and clean hands. Pair any gentle touch pause with slow, comfortable breathing.",
              },
              {
                title: "2. Light comfort-level touch only",
                body: "Never apply forceful, sharp, or painful pressure. If a point feels tender or irritating, release immediately.",
              },
              {
                title: "3. Keep pauses brief",
                body: "Traditional guides generally recommend short 30–60 second pauses per region while breathing naturally.",
              },
              {
                title: "4. Listen to your body",
                body: "Persistent discomfort, dizziness, or ongoing symptoms should always be evaluated by a qualified healthcare professional.",
              },
            ].map((step) => (
              <div
                key={step.title}
                className="rounded-2xl border border-[#F0DCE6] bg-[#FFFAFC] p-4 space-y-1.5"
              >
                <p className="font-semibold text-[#3E2245]">{step.title}</p>
                <p className="text-xs text-[#6E5673] leading-relaxed">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === "safety" && (
        <div className="rounded-[1.75rem] border border-[#EFCCD9] bg-[#FFF8FB] p-6 space-y-4">
          <h3 className="font-display text-2xl font-semibold text-[#3E2245]">
            Important Safety &amp; Educational Context
          </h3>
          <ul className="space-y-2.5 text-sm text-[#64425B] list-disc list-inside leading-relaxed">
            <li>
              This guide shares traditional and educational information only—it
              does <strong>not</strong> diagnose, cure, or guarantee relief from
              medical conditions, anxiety, or menstrual pain.
            </li>
            <li>
              Avoid pressing on injured, swollen, bruised, inflamed, infected,
              or painful areas of the body.
            </li>
            <li>
              Certain points—such as LI4 (Hegu)—are traditionally noted to be{" "}
              <strong>avoided during pregnancy</strong>. Always consult a
              clinician if pregnant or managing a health condition.
            </li>
            <li>
              For persistent physical or emotional symptoms, please speak with a
              qualified doctor or mental health professional.
            </li>
          </ul>
        </div>
      )}

      {/* Point Detail Modal */}
      {selectedPoint && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="acupressure-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1A33]/45 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
        >
          <div className="relative w-full max-w-2xl rounded-[2rem] border border-[#ECCEE0] bg-white overflow-hidden shadow-[0_28px_60px_-20px_rgba(46,26,51,0.35)]">
            <div className="flex items-center justify-between gap-3 border-b border-[#F2E0EB] px-6 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A68B0]">
                  {selectedPoint.region} region &middot;{" "}
                  {selectedPoint.designation}
                </p>
                <h2
                  id="acupressure-modal-title"
                  className="font-display text-2xl font-semibold text-[#3E2245]"
                >
                  {selectedPoint.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPoint(null)}
                aria-label="Close acupressure point details"
                className="h-9 w-9 rounded-full border border-[#E6D0DF] bg-[#FFFAFC] flex items-center justify-center text-[#5A3463] hover:bg-[#FCEFF5] cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <div className="aspect-[4/3] max-h-64 w-full overflow-hidden rounded-2xl border border-[#F0DCE6] bg-[#FFF8FA]">
                <AcupressureDiagram pointKey={selectedPoint.key} />
              </div>

              <div className="space-y-3 text-sm text-[#563D5D]">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#8C6895]">
                    Location Description
                  </h3>
                  <p className="mt-1 leading-relaxed">
                    {selectedPoint.locationDescription}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#8C6895]">
                    Traditional / Educational Context
                  </h3>
                  <p className="mt-1 leading-relaxed">
                    {selectedPoint.traditionalContext}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E6D5EE] bg-[#F8F1FC] p-4">
                  <h3 className="text-xs font-semibold text-[#5E3879]">
                    Gentle Comfort Guidance
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#644B73]">
                    {selectedPoint.gentleGuidance}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#F0CCD9] bg-[#FDF1F5] p-4 flex items-start gap-2.5">
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-[#A24367]" />
                  <div className="text-xs text-[#7D3C55] leading-relaxed">
                    <p className="font-semibold">Safety Information</p>
                    <p className="mt-0.5">{selectedPoint.safetyNote}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                {onRecordSession && (
                  <button
                    type="button"
                    disabled={savingKey === selectedPoint.key}
                    onClick={() => handleLogPause(selectedPoint)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#9E6BB8] px-5 py-2 text-xs font-semibold text-white hover:bg-[#8654A0] cursor-pointer disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {loggedKey === selectedPoint.key
                      ? "Pause Logged"
                      : savingKey === selectedPoint.key
                        ? "Saving..."
                        : "Log Mindful Pause"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedPoint(null)}
                  className="rounded-full border border-[#DFC7E2] bg-white px-4 py-2 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
