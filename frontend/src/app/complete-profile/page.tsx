import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { ProfileForm } from "@/components/common/ProfileForm";
import type { UserProfile } from "@/types/user";

export const metadata: Metadata = {
  title: "Your Profile",
  description: "Complete your WellHer profile and privacy preferences.",
};

async function ProfileContent() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/login?callbackUrl=/complete-profile");
  }

  await connectToDatabase();
  const userDoc = await User.findById(userId).lean();

  if (!userDoc) {
    redirect("/login?callbackUrl=/complete-profile");
  }

  const initialProfile: UserProfile = {
    id: userDoc._id.toString(),
    name: userDoc.name,
    preferredName: userDoc.preferredName ?? "",
    email: userDoc.email,
    dateOfBirth: userDoc.dateOfBirth
      ? new Date(userDoc.dateOfBirth).toISOString().slice(0, 10)
      : null,
    timezone: userDoc.timezone ?? "Asia/Kolkata",
    preferences: {
      units: userDoc.preferences?.units ?? "metric",
      emailUpdates: Boolean(userDoc.preferences?.emailUpdates),
    },
    consent: {
      termsAccepted: Boolean(userDoc.consent?.termsAccepted),
      termsAcceptedAt: userDoc.consent?.termsAcceptedAt
        ? new Date(userDoc.consent.termsAcceptedAt).toISOString()
        : null,
      privacyAccepted: Boolean(userDoc.consent?.privacyAccepted),
      privacyAcceptedAt: userDoc.consent?.privacyAcceptedAt
        ? new Date(userDoc.consent.privacyAcceptedAt).toISOString()
        : null,
      healthDataConsent: Boolean(userDoc.consent?.healthDataConsent),
      aiAssistantConsent: Boolean(userDoc.consent?.aiAssistantConsent),
    },
    profileCompleted: Boolean(userDoc.profileCompleted),
    createdAt: new Date(userDoc.createdAt).toISOString(),
    updatedAt: new Date(userDoc.updatedAt).toISOString(),
  };

  return <ProfileForm initialProfile={initialProfile} />;
}

export default function CompleteProfilePage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-dark">
          Account &amp; Privacy
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
          Your WellHer profile
        </h1>
        <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
          Set your basic details, time zone, and privacy preferences. Detailed
          health questions are only asked inside each module with your consent.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-96 rounded-[2rem] border border-line bg-surface animate-pulse" />
        }
      >
        <ProfileContent />
      </Suspense>
    </section>
  );
}
