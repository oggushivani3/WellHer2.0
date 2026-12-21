import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/common/AuthCard";
import { ResetPasswordForm } from "@/components/common/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Choose a new password for your WellHer account.",
};

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title="Set a new password"
      subtitle="Choose a strong new password for your WellHer account."
      footer={
        <Link
          href="/login"
          className="font-semibold text-sage-dark hover:underline"
        >
          Back to log in
        </Link>
      }
    >
      <Suspense
        fallback={
          <div className="h-44 rounded-2xl bg-cream-soft animate-pulse" />
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthCard>
  );
}
