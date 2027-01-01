import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { MonthlyInsightsWorkspace } from "@/components/femtech/MonthlyInsightsWorkspace";

export const metadata: Metadata = {
  title: "Monthly Insights",
  description:
    "Monthly summaries and visual reports from your saved FemTech cycle and symptom records.",
};

async function AuthenticatedMonthlyInsightsContent() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/femtech/insights");
  }

  return <MonthlyInsightsWorkspace />;
}

export default function FemtechInsightsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 pb-8">
          <div className="h-10 w-40 rounded-full bg-[#F6E4E6] animate-pulse" />
          <div className="h-24 w-2/3 rounded-3xl border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="h-28 rounded-3xl border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse" />
            <div className="h-28 rounded-3xl border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse" />
            <div className="h-28 rounded-3xl border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse" />
            <div className="h-28 rounded-3xl border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse" />
          </div>
        </div>
      }
    >
      <AuthenticatedMonthlyInsightsContent />
    </Suspense>
  );
}
