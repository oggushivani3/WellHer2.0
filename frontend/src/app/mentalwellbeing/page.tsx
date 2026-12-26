import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import {
  ArrowRight,
  BarChart3,
  BookHeart,
  BookOpen,
  MessageSquareHeart,
  Sparkles,
} from "lucide-react";
import mongoose from "mongoose";
import { auth } from "@/lib/auth";
import { connectToDatabase, isMongoUriConfigured } from "@/lib/mongodb";
import {
  buildGentleSuggestion,
  buildOverviewTrend,
  calculateCheckInStreak,
  getDateKey,
  serializeCheckIn,
  serializeSleepRecord,
  serializeStressRecord,
} from "@/lib/mentalwellbeing/analytics";
import MentalWellbeingCheckIn from "@/models/mentalWellbeingCheckIn";
import MentalWellbeingJournal from "@/models/mentalWellbeingJournal";
import MentalWellbeingPractice from "@/models/mentalWellbeingPractice";
import MentalWellbeingSleep from "@/models/mentalWellbeingSleep";
import MentalWellbeingStress from "@/models/mentalWellbeingStress";
import User from "@/models/User";
import { WellbeingHero } from "@/components/mentalwellbeing/WellbeingHero";
import { DashboardFeatureCards } from "@/components/mentalwellbeing/DashboardFeatureCards";
import { LifeStageCards } from "@/components/mentalwellbeing/life-stage/LifeStageCards";
import { SafetyBanner } from "@/components/mentalwellbeing/SafetyBanner";
import type { MentalWellbeingOverview } from "@/types/mentalWellbeing";

export const metadata: Metadata = {
  title: "Mental Wellbeing Dashboard",
  description:
    "Your WellHer Mental Wellbeing hub for HERMind mood check-ins, Mindful Moments practices, and Sleep & Stress tracking.",
};

const SECONDARY_TOOLS = [
  {
    href: "/mentalwellbeing/insights",
    title: "Wellness Insights",
    description: "Weekly & monthly mood, stress, sleep, and energy trends.",
    icon: BarChart3,
    tone: "bg-[#F4ECFA] border-[#E3D0F0] text-[#7D539D]",
  },
  {
    href: "/mentalwellbeing/journal",
    title: "Private Journal & Grounding",
    description: "Reflective writing prompts and 5-4-3-2-1 grounding.",
    icon: BookHeart,
    tone: "bg-[#FDEEF4] border-[#F0CFE0] text-[#BC5C88]",
  },
  {
    href: "/mentalwellbeing/assistant",
    title: "AI Wellbeing Assistant",
    description: "Consent-based, supportive general self-care guidance.",
    icon: MessageSquareHeart,
    tone: "bg-[#FBF1E9] border-[#EED7C4] text-[#AC6E48]",
  },
  {
    href: "/mentalwellbeing/resources",
    title: "Resources & Safety",
    description: "Educational guides and verified professional support links.",
    icon: BookOpen,
    tone: "bg-[#EEF5F0] border-[#CEE0D4] text-[#4C7A5D]",
  },
] as const;

async function loadOverview(): Promise<MentalWellbeingOverview> {
  let userName = "";
  let userId: string | undefined;

  try {
    const session = await auth();
    userId = session?.user?.id;
    userName = session?.user?.name?.trim() || "";
  } catch {
    userId = undefined;
  }

  const dbConfigured = isMongoUriConfigured();
  let aiAssistantConsent = false;
  let healthDataConsent = false;
  let todayCheckIn = null;
  let latestSleep = null;
  let latestStress = null;
  let checkInStreakDays = 0;
  let recentPracticeCount = 0;
  let journalCount = 0;
  let moodTrend: MentalWellbeingOverview["moodTrend"] = [];
  let hasData = false;

  if (dbConfigured && userId) {
    try {
      await connectToDatabase();
      const userObjectId = new mongoose.Types.ObjectId(userId);
      const [user, recentDocs, practiceCount, jCount, sleepDoc, stressDoc] =
        await Promise.all([
          User.findById(userId)
            .select("name preferredName timezone consent")
            .lean(),
          MentalWellbeingCheckIn.find({ userId: userObjectId })
            .sort({ dateKey: -1 })
            .limit(14)
            .lean(),
          MentalWellbeingPractice.countDocuments({ userId: userObjectId }),
          MentalWellbeingJournal.countDocuments({ userId: userObjectId }),
          MentalWellbeingSleep.findOne({ userId: userObjectId })
            .sort({ dateKey: -1 })
            .lean(),
          MentalWellbeingStress.findOne({ userId: userObjectId })
            .sort({ dateKey: -1 })
            .lean(),
        ]);

      const timezone = user?.timezone || "UTC";
      const todayKey = getDateKey(new Date(), timezone);

      if (user) {
        userName = user.preferredName?.trim() || user.name?.trim() || userName;
        aiAssistantConsent = Boolean(user.consent?.aiAssistantConsent);
        healthDataConsent = Boolean(user.consent?.healthDataConsent);
      }

      const recent = recentDocs.map((doc) => serializeCheckIn(doc));
      latestSleep = sleepDoc ? serializeSleepRecord(sleepDoc) : null;
      latestStress = stressDoc ? serializeStressRecord(stressDoc) : null;
      recentPracticeCount = practiceCount;
      journalCount = jCount;
      hasData =
        recent.length > 0 ||
        recentPracticeCount > 0 ||
        journalCount > 0 ||
        latestSleep !== null ||
        latestStress !== null;
      todayCheckIn = recent.find((entry) => entry.dateKey === todayKey) ?? null;
      checkInStreakDays = calculateCheckInStreak(
        recent.map((entry) => entry.dateKey),
        todayKey
      );
      moodTrend = buildOverviewTrend(recent.slice(0, 7));
    } catch {
      // Keep dashboard accessible even if MongoDB is temporarily unreachable.
    }
  }

  return {
    userName,
    hasData,
    dbConfigured,
    aiAssistantConsent,
    healthDataConsent,
    todayCheckIn,
    latestSleep,
    latestStress,
    recentPracticeCount,
    journalCount,
    checkInStreakDays,
    moodTrend,
    gentleSuggestion: buildGentleSuggestion(todayCheckIn, latestStress),
  };
}

async function DashboardContent() {
  await connection();
  const overview = await loadOverview();

  return (
    <div className="space-y-6">
      <WellbeingHero userName={overview.userName || undefined} />

      <DashboardFeatureCards overview={overview} />

      <LifeStageCards />

      {/* Subtle status row when local database is not configured yet */}
      {!overview.dbConfigured && (
        <div
          role="status"
          className="rounded-2xl border border-[#EFE0CC] bg-[#FFF9F2] px-4 py-3 text-xs text-[#735538] flex flex-wrap items-center gap-2"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-[#BA7E4E]" aria-hidden="true" />
          <span>
            Local preview mode: connect <code className="font-mono">MONGODB_URI</code> in{" "}
            <code className="font-mono">frontend/.env.local</code> to enable saved check-ins,
            journal entries, sleep logs, and stress records.
          </span>
        </div>
      )}

      {/* Quick access to additional Mental Wellbeing spaces */}
      <section aria-labelledby="mw-more-tools" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="mw-more-tools"
            className="font-display text-xl font-semibold text-[#3E2245]"
          >
            More Supportive Spaces
          </h2>
          <span className="text-xs font-medium text-[#84698B]">
            Private &amp; self-paced
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {SECONDARY_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="group flex flex-col gap-2.5 rounded-2xl border border-[#EFDAE5] bg-white/95 p-4 shadow-[0_6px_20px_-14px_rgba(75,42,82,0.18)] hover:border-[#D7B3DA] hover:shadow-[0_12px_26px_-14px_rgba(75,42,82,0.22)] transition-all"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`h-9 w-9 rounded-xl border flex items-center justify-center ${tool.tone}`}
                  >
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <ArrowRight
                    className="h-4 w-4 text-[#A488AC] transition-transform group-hover:translate-x-0.5 group-hover:text-[#7A4A8C]"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#3E2245]">
                    {tool.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#735A7A] leading-relaxed">
                    {tool.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <SafetyBanner compact />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="h-64 rounded-[2rem] bg-white/70 border border-[#F0DCE5] animate-pulse" />
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-4 h-[460px] rounded-[1.75rem] bg-white/70 border border-[#F0DCE5] animate-pulse" />
        <div className="xl:col-span-4 h-[460px] rounded-[1.75rem] bg-white/70 border border-[#EBC980]/60 animate-pulse" />
        <div className="xl:col-span-4 h-[460px] rounded-[1.75rem] bg-white/70 border border-[#F0DCE5] animate-pulse" />
      </div>
    </div>
  );
}

export default function MentalWellbeingDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
