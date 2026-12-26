"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Flower2, Hand, Headphones } from "lucide-react";
import { YogaLibrary } from "@/components/mentalwellbeing/YogaLibrary";
import { MeditationLibrary } from "@/components/mentalwellbeing/MeditationLibrary";
import { AcupressureGuide } from "@/components/mentalwellbeing/AcupressureGuide";
import { SafetyBanner } from "@/components/mentalwellbeing/SafetyBanner";
import type {
  PracticeCategory,
  PracticeSessionRecord,
} from "@/types/mentalWellbeing";

type PracticeTab = "yoga" | "meditation" | "acupressure";

interface MindfulMomentsClientProps {
  initialTab: PracticeTab;
  initialSessions: PracticeSessionRecord[];
  dbConfigured: boolean;
}

const TABS: ReadonlyArray<{
  key: PracticeTab;
  label: string;
  subtitle: string;
  icon: typeof Flower2;
}> = [
  {
    key: "yoga",
    label: "Yoga",
    subtitle: "Gentle stress-relief poses",
    icon: Flower2,
  },
  {
    key: "meditation",
    label: "Meditation",
    subtitle: "Guided timer & breathing",
    icon: Headphones,
  },
  {
    key: "acupressure",
    label: "Acupressure",
    subtitle: "Educational points guide",
    icon: Hand,
  },
];

export function MindfulMomentsClient({
  initialTab,
  initialSessions,
  dbConfigured,
}: MindfulMomentsClientProps) {
  const [activeTab, setActiveTab] = useState<PracticeTab>(initialTab);
  const [sessions, setSessions] =
    useState<PracticeSessionRecord[]>(initialSessions);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleRecordSession = async (payload: {
    category: PracticeCategory;
    practiceKey: string;
    title: string;
    durationMinutes: number;
  }) => {
    setToast(null);
    if (!dbConfigured) {
      setToast({
        type: "error",
        text: "Configure MONGODB_URI in frontend/.env.local to save completed practice history.",
      });
      return;
    }

    try {
      const response = await fetch("/api/mentalwellbeing/practices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await response.json()) as {
        success: boolean;
        data?: PracticeSessionRecord;
        message?: string;
      };

      if (!response.ok || !json.success || !json.data) {
        setToast({
          type: "error",
          text: json.message ?? "Unable to save practice session.",
        });
        return;
      }

      setSessions((prev) => [json.data!, ...prev]);
      setToast({
        type: "success",
        text: `Logged "${json.data.title}" (${json.data.durationMinutes} min).`,
      });
    } catch {
      setToast({
        type: "error",
        text: "Network error while saving your session.",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Page header + 3-tab switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#EBC980] bg-[#FFF8E6] px-3 py-1 text-xs font-semibold text-[#6F4D12]">
            <Flower2 className="h-3.5 w-3.5 text-[#BA872B]" aria-hidden="true" />
            Mindful Moments &middot; Featured Practice Hub
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#3E2245]">
            Yoga, Meditation &amp; Acupressure
          </h1>
          <p className="text-sm text-[#6E5673] max-w-2xl leading-relaxed">
            Switch calmly between gentle yoga flows, guided meditation with
            GSAP breathing, and our educational acupressure guide.
          </p>
        </div>

        <Link
          href="/mentalwellbeing"
          className="self-start lg:self-auto rounded-full border border-[#E6D0DF] bg-white px-4 py-1.5 text-xs font-semibold text-[#5A3463] hover:bg-[#FCEFF5] transition-colors"
        >
          Back to Hub
        </Link>
      </div>

      {/* Dynamic tab bar — switches content without navigating away */}
      <div
        role="tablist"
        aria-label="Mindful Moments practice sections"
        className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-[1.75rem] border border-[#EFD6E3] bg-white/90 p-2 shadow-[0_10px_28px_-18px_rgba(75,42,82,0.16)]"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left transition-all cursor-pointer ${
                active
                  ? "bg-gradient-to-r from-[#DF82AE] to-[#9E6BB8] text-white shadow-[0_10px_22px_-12px_rgba(158,107,184,0.7)]"
                  : "text-[#5A3F61] hover:bg-[#FCEFF5]"
              }`}
            >
              <span
                className={`h-10 w-10 shrink-0 rounded-xl flex items-center justify-center ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-[#F8EAF4] text-[#9E65AE]"
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{tab.label}</span>
                <span
                  className={`block text-[11px] truncate ${
                    active ? "text-white/90" : "text-[#84698B]"
                  }`}
                >
                  {tab.subtitle}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {toast && (
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3 text-xs font-medium flex items-center gap-2 ${
            toast.type === "success"
              ? "border-[#C7E0D0] bg-[#EFF8F2] text-[#2F6444]"
              : "border-[#F1C3D1] bg-[#FDF0F4] text-[#942E50]"
          }`}
        >
          {toast.type === "success" && (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Active Tab Panel */}
      <div role="tabpanel">
        {activeTab === "yoga" && (
          <YogaLibrary
            recentSessions={sessions}
            onRecordSession={handleRecordSession}
          />
        )}
        {activeTab === "meditation" && (
          <MeditationLibrary onRecordSession={handleRecordSession} />
        )}
        {activeTab === "acupressure" && (
          <AcupressureGuide onRecordSession={handleRecordSession} />
        )}
      </div>

      <SafetyBanner compact />
    </div>
  );
}
