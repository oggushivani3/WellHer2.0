import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/common/AuthCard";
import { SignupForm } from "@/components/common/SignupForm";

export const metadata: Metadata = {
  title: "Sign up",
  description: "Create your private WellHer wellness account.",
};

export default function SignupPage() {
  return (
    <AuthCard
      title="Create your account"
      subtitle="Join WellHer with one private profile for NutriTech, FemTech, and Mental Wellbeing."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-sage-dark hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthCard>
  );
}
