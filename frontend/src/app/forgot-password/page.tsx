import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/common/AuthCard";
import { ForgotPasswordForm } from "@/components/common/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Request a secure password reset link for your WellHer account.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter your email address and we'll prepare a secure, single-use reset link."
      footer={
        <Link
          href="/login"
          className="font-semibold text-sage-dark hover:underline"
        >
          Back to log in
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
