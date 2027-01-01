import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { CycleCalendarWorkspace } from "@/components/femtech/CycleCalendarWorkspace";

export const metadata: Metadata = {
  title: "Cycle Calendar",
  description:
    "Interactive monthly Cycle Calendar in WellHer FemTech to track, save, and update period start and end dates.",
};

async function AuthenticatedCalendarContent() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/femtech/calendar");
  }

  return <CycleCalendarWorkspace />;
}

export default function FemtechCalendarPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 pb-8">
          <div className="h-10 w-40 rounded-full bg-[#F6E4E6] animate-pulse" />
          <div className="h-24 w-2/3 rounded-3xl border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="h-[520px] rounded-[2rem] border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse lg:col-span-7" />
            <div className="h-[520px] rounded-[2rem] border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse lg:col-span-5" />
          </div>
        </div>
      }
    >
      <AuthenticatedCalendarContent />
    </Suspense>
  );
}
