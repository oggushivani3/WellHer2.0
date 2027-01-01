import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { DashboardView } from "@/components/common/DashboardView";
import { getDisplayFirstName, resolveSafeTimezone } from "@/lib/date-utils";
import type { DashboardUserSummary } from "@/types/user";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Your personal WellHer hub for NutriTech, FemTech, Mental Wellbeing, and account settings.",
};

function getPreviewSummary(): DashboardUserSummary {
  return {
    displayName: "Guest",
    email: "Sign in to connect your account",
    emailVerifiedAt: null,
    hasPreferredName: false,
    hasDateOfBirth: false,
    timezone: "Asia/Kolkata",
    units: "metric",
    emailUpdates: false,
    healthDataConsent: false,
    aiAssistantConsent: false,
    profileCompleted: false,
    createdAt: new Date().toISOString(),
  };
}

async function DashboardContent() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return <DashboardView user={getPreviewSummary()} isPreview />;
  }

  let userDoc = null;
  try {
    await connectToDatabase();
    userDoc = await User.findById(userId).select("-passwordHash").lean();
  } catch (error) {
    console.warn("Dashboard transient database retry:", error instanceof Error ? error.name : error);
    try {
      await connectToDatabase();
      userDoc = await User.findById(userId).select("-passwordHash").lean();
    } catch {
      return (
        <div className="mx-auto w-full max-w-2xl px-4 py-16 text-center space-y-3">
          <div className="rounded-[2rem] border border-line bg-surface p-8 shadow-card space-y-3">
            <h1 className="font-display text-2xl font-semibold text-ink">
              Connection temporarily interrupted
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              We couldn&apos;t reach your account right now due to a brief network
              interruption. Please refresh the page in a few seconds.
            </p>
            <a
              href="/dashboard"
              className="inline-flex items-center justify-center min-h-[42px] rounded-full bg-berry px-6 text-sm font-semibold text-white hover:bg-berry-dark transition-colors"
            >
              Retry dashboard
            </a>
          </div>
        </div>
      );
    }
  }

  if (!userDoc) {
    return <DashboardView user={getPreviewSummary()} isPreview />;
  }

  const userSummary: DashboardUserSummary = {
    displayName: getDisplayFirstName(userDoc.preferredName, userDoc.name),
    email: userDoc.email,
    emailVerifiedAt: userDoc.emailVerifiedAt
      ? new Date(userDoc.emailVerifiedAt).toISOString()
      : null,
    hasPreferredName: Boolean(userDoc.preferredName?.trim()),
    hasDateOfBirth: Boolean(userDoc.dateOfBirth),
    timezone: resolveSafeTimezone(userDoc.timezone),
    units: userDoc.preferences?.units === "imperial" ? "imperial" : "metric",
    emailUpdates: Boolean(userDoc.preferences?.emailUpdates),
    healthDataConsent: Boolean(userDoc.consent?.healthDataConsent),
    aiAssistantConsent: Boolean(userDoc.consent?.aiAssistantConsent),
    profileCompleted: Boolean(userDoc.profileCompleted),
    createdAt: new Date(userDoc.createdAt).toISOString(),
  };

  return <DashboardView user={userSummary} />;
}

function DashboardSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading your dashboard"
      className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 animate-pulse"
    >
      <div className="h-48 rounded-[2rem] bg-berry-soft/60 border border-line" />
      <div className="flex gap-2">
        <div className="h-10 w-24 rounded-full bg-surface border border-line" />
        <div className="h-10 w-32 rounded-full bg-surface border border-line" />
        <div className="h-10 w-28 rounded-full bg-surface border border-line" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-40 rounded-3xl bg-surface border border-line"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-80 rounded-[2rem] bg-surface border border-line"
          />
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
