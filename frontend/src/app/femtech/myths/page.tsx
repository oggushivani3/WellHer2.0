import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { MythVsFactExperience } from "@/components/femtech/myths/MythVsFactExperience";

export const metadata: Metadata = {
  title: "Myth vs Fact | FemTech",
  description:
    "Flip through 8 interactive reproductive health myths and evidence-based facts in English, Telugu, and Hindi, then test your knowledge with a 5-question quiz.",
};

async function AuthenticatedMythFactContent() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/femtech/myths");
  }

  return <MythVsFactExperience />;
}

export default function FemtechMythsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-5 pb-8">
          <div className="h-9 w-64 rounded-full bg-[#F6E4E6] animate-pulse" />
          <div className="h-36 rounded-[2rem] border border-[#E8D5DA] bg-[#FFFDFC] animate-pulse" />
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="h-14 rounded-2xl bg-[#F6E4E6] animate-pulse" />
            <div className="h-14 rounded-2xl bg-[#F6E4E6] animate-pulse" />
            <div className="h-14 rounded-2xl bg-[#F6E4E6] animate-pulse" />
            <div className="h-14 rounded-2xl bg-[#F6E4E6] animate-pulse" />
          </div>
          <div className="h-80 rounded-[2rem] border border-[#E8D5DA] bg-[#FFFDFC] animate-pulse" />
        </div>
      }
    >
      <AuthenticatedMythFactContent />
    </Suspense>
  );
}
