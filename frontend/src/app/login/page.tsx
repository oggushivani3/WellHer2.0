import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/common/AuthCard";
import { LoginForm } from "@/components/common/LoginForm";

export const metadata: Metadata = {
  title: "Log in",
  description: "Sign in to your WellHer account.",
};

export default function LoginPage() {
  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to continue your personalised wellness journey."
      footer={
        <>
          New to WellHer?{" "}
          <Link
            href="/signup"
            className="font-semibold text-sage-dark hover:underline"
          >
            Create a free account
          </Link>
        </>
      }
    >
      <Suspense
        fallback={
          <div className="h-56 rounded-2xl bg-cream-soft animate-pulse" />
        }
      >
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
