import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/common/AuthCard";
import { VerifyEmailCard } from "@/components/common/VerifyEmailCard";

export const metadata: Metadata = {
  title: "Confirm Email",
  description: "Confirm your email address for your WellHer account.",
};

export default function VerifyEmailPage() {
  return (
    <AuthCard
      title="Email Confirmation"
      subtitle="We're verifying your WellHer account email address."
      footer={
        <Link
          href="/"
          className="font-semibold text-berry-dark hover:underline"
        >
          Back to Home
        </Link>
      }
    >
      <Suspense
        fallback={
          <div className="h-36 rounded-2xl bg-berry-soft/60 animate-pulse" />
        }
      >
        <VerifyEmailCard />
      </Suspense>
    </AuthCard>
  );
}
