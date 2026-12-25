import Link from "next/link";
import type { Metadata } from "next";
import {
  BookOpen,
  ExternalLink,
  HeartHandshake,
  Moon,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Wind,
} from "lucide-react";
import { SafetyBanner } from "@/components/mentalwellbeing/SafetyBanner";
import type { CrisisHelpline } from "@/types/mentalWellbeing";

export const metadata: Metadata = {
  title: "Resources & Safety",
  description:
    "Mental wellbeing education, stress management and sleep hygiene guides, professional support guidance, and verified India helplines.",
};

const INDIA_HELPLINES: readonly CrisisHelpline[] = [
  {
    name: "Tele-MANAS (Ministry of Health & Family Welfare, Govt. of India)",
    number: "14416 / 1800-891-4416",
    availability: "24/7 · Toll-free · Multiple Indian languages",
    description:
      "National mental health helpline connecting callers confidentially to trained counsellors and mental health specialists.",
    officialSource: "https://telemanas.mohfw.gov.in/",
  },
  {
    name: "KIRAN Mental Health Rehabilitation Helpline (DEPwD, Govt. of India)",
    number: "1800-599-0019",
    availability: "24/7 · Toll-free · Multilingual",
    description:
      "Government mental health support line for early screening, psychological first aid, and distress guidance.",
    officialSource: "https://www.pib.gov.in/",
  },
  {
    name: "Emergency Response Support System (ERSS India)",
    number: "112",
    availability: "24/7 · Pan-India emergency line",
    description:
      "Unified national emergency number for urgent medical, ambulance, police, or immediate safety assistance.",
    officialSource: "https://112.gov.in/",
  },
];

const WELLBEING_GUIDES = [
  {
    title: "Understanding Stress & Recovery Pauses",
    icon: Wind,
    tone: "bg-[#FCEEF5] border-[#F0D6E4] text-[#B85A84]",
    points: [
      "Everyday stress rises and falls; brief intentional pauses (3–5 minutes) help signal safety and slow down rushing thoughts.",
      "Pair gentle movement or slow exhales (like 4-4-6 breathing) with realistic boundaries around screen time and workload.",
    ],
    href: "/mentalwellbeing/stress",
    linkLabel: "Open Stress Monitor",
  },
  {
    title: "Practical Sleep Hygiene Foundations",
    icon: Moon,
    tone: "bg-[#F4ECFA] border-[#E3D0F0] text-[#7D539D]",
    points: [
      "Aim for steady wake-up and wind-down windows rather than worrying about a single restless night.",
      "Dim bright screens 30 minutes before bed, keep your room cool and quiet, and try light restorative stretching.",
    ],
    href: "/mentalwellbeing/sleep",
    linkLabel: "Open Sleep Tracker",
  },
  {
    title: "Gentle Self-Care Without Perfection",
    icon: Sparkles,
    tone: "bg-[#FBF2EB] border-[#EED7C4] text-[#AC6E48]",
    points: [
      "Self-care includes hydration, nourishing meals, stepping outdoors for daylight, and talking honestly with someone you trust.",
      "Journaling or sensory grounding (5-4-3-2-1) can help when thoughts feel repetitive or scattered.",
    ],
    href: "/mentalwellbeing/journal",
    linkLabel: "Open Private Journal",
  },
] as const;

export default function MentalWellbeingResourcesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#CEE0D4] bg-white/90 px-3 py-1 text-xs font-medium text-[#3D6A4E]">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Resources &amp; Safety
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#3E2245]">
            Wellbeing Guides &amp; Support
          </h1>
          <p className="text-sm text-[#6E5673] max-w-2xl leading-relaxed">
            Educational guides for everyday balance alongside verified emergency
            and professional support resources.
          </p>
        </div>

        <Link
          href="/mentalwellbeing"
          className="self-start sm:self-auto rounded-full border border-[#E6D0DF] bg-white px-4 py-1.5 text-xs font-semibold text-[#5A3463] hover:bg-[#FCEFF5] transition-colors"
        >
          Back to Hub
        </Link>
      </div>

      {/* Prominent Safety Banner */}
      <SafetyBanner showResourceLink={false} />

      {/* Crisis & Emergency Support (Verified India Helplines) */}
      <section
        aria-labelledby="mw-crisis-support"
        className="rounded-[2rem] border-2 border-[#EBB8CB] bg-gradient-to-br from-[#FFF6F9] via-white to-[#FDF1F6] p-5 sm:p-7 shadow-[0_12px_30px_-18px_rgba(145,60,96,0.2)] space-y-4"
      >
        <div className="flex items-start gap-3">
          <span className="h-11 w-11 shrink-0 rounded-2xl bg-[#FCE3ED] border border-[#EFC2D3] text-[#A23E66] flex items-center justify-center">
            <PhoneCall className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="mw-crisis-support"
              className="font-display text-2xl font-semibold text-[#4B1F34]"
            >
              Immediate &amp; Crisis Support (India)
            </h2>
            <p className="text-xs sm:text-sm text-[#6F3E55] mt-0.5 leading-relaxed">
              If you feel unsafe, overwhelmed, or in immediate emotional crisis,
              please reach out to a trusted person near you and contact a
              verified helpline or emergency service right away.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {INDIA_HELPLINES.map((line) => (
            <article
              key={line.name}
              className="rounded-3xl border border-[#F0CEDB] bg-white p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#8E3558]">
                  {line.availability}
                </p>
                <h3 className="text-sm font-semibold text-[#3E2245] leading-snug">
                  {line.name}
                </h3>
                <p className="font-display text-xl font-semibold text-[#9F3660]">
                  {line.number}
                </p>
                <p className="text-xs text-[#6B4E69] leading-relaxed">
                  {line.description}
                </p>
              </div>

              <a
                href={line.officialSource}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A3F6E] hover:underline"
              >
                Official Portal
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>

        <p className="text-[11px] text-[#7D556A]">
          Outside India? Contact your local emergency number or search verified
          regional support directories via{" "}
          <a
            href="https://findahelpline.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline hover:text-[#4B1F34]"
          >
            findahelpline.com
          </a>
          .
        </p>
      </section>

      {/* Educational Guides */}
      <section aria-labelledby="mw-edu-guides" className="space-y-4">
        <h2
          id="mw-edu-guides"
          className="font-display text-2xl font-semibold text-[#3E2245]"
        >
          Wellbeing Education &amp; Self-Care Guides
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {WELLBEING_GUIDES.map((guide) => {
            const Icon = guide.icon;
            return (
              <article
                key={guide.title}
                className="rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_10px_26px_-18px_rgba(75,42,82,0.18)] flex flex-col gap-4"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`h-10 w-10 shrink-0 rounded-2xl border flex items-center justify-center ${guide.tone}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-lg font-semibold text-[#3E2245] leading-snug">
                    {guide.title}
                  </h3>
                </div>

                <ul className="space-y-2 text-xs text-[#614768] leading-relaxed flex-1">
                  {guide.points.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#B582C8] shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={guide.href}
                  className="inline-flex items-center justify-center rounded-full border border-[#DFC7E2] bg-[#FAF2FA] px-4 py-2 text-xs font-semibold text-[#643A78] hover:bg-[#F3E2F4] transition-colors mt-auto"
                >
                  {guide.linkLabel}
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* Professional Support Guidance */}
      <section className="rounded-[1.75rem] border border-[#E5D5EE] bg-white/95 p-6 shadow-[0_10px_26px_-18px_rgba(75,42,82,0.18)] grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#3E2245] flex items-center gap-2">
            <Stethoscope
              className="h-5 w-5 text-[#9864B0]"
              aria-hidden="true"
            />
            When to Seek Professional Care
          </h2>
          <p className="text-xs text-[#614768] leading-relaxed">
            Self-reflection apps support daily awareness, not clinical care.
            Consider speaking with a doctor, licensed psychologist, or
            counsellor if sadness, worry, exhaustion, or sleep disruption feels
            persistent, worsens, or interferes with everyday life.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#3E2245] flex items-center gap-2">
            <HeartHandshake
              className="h-5 w-5 text-[#C26791]"
              aria-hidden="true"
            />
            Your Privacy &amp; Boundaries on WellHer
          </h2>
          <p className="text-xs text-[#614768] leading-relaxed">
            All mood check-ins, sleep logs, stress entries, and private journal
            notes belong solely to your authenticated account. Optional AI
            features are consent-controlled in{" "}
            <Link
              href="/complete-profile"
              className="font-semibold text-[#7A3F7A] underline"
            >
              Profile &amp; Consent Settings
            </Link>
            .
          </p>
          <p className="text-[11px] text-[#84698B] flex items-center gap-1.5 pt-1">
            <ShieldCheck className="h-3.5 w-3.5 text-[#528A68]" />
            Non-diagnostic educational tools only.
          </p>
        </div>
      </section>
    </div>
  );
}
