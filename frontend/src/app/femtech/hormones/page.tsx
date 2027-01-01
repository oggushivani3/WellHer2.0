import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { CycleAnimationTheater } from "@/components/femtech/explore/CycleAnimationTheater";

export const metadata: Metadata = {
  title: "Cycle & Hormone Explorer | FemTech",
  description:
    "Watch an interactive, in-page animated lesson explaining the menstrual cycle, follicle growth, ovulation, and hormone signals.",
};

async function AuthenticatedHormoneAwarenessContent() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/femtech/hormones");
  }

  return <CycleAnimationTheater />;
}

export default function FemtechHormonesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4 pb-8">
          <div className="flex items-center justify-between gap-3">
            <div className="h-9 w-36 rounded-full bg-[#F6E4E6] animate-pulse" />
            <div className="h-9 w-56 rounded-full bg-[#F6E4E6] animate-pulse" />
          </div>
          <div className="rounded-[2rem] border border-[#E8D5DA] bg-[#FFFDFC] p-4 sm:p-6">
            <div className="mb-3 h-7 w-80 max-w-full rounded-full bg-[#F6E4E6] animate-pulse" />
            <div className="aspect-[16/9] w-full rounded-[1.5rem] bg-[#FAF4F2] animate-pulse" />
          </div>
        </div>
      }
    >
      <AuthenticatedHormoneAwarenessContent />
    </Suspense>
  );
}
