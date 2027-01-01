import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { SymptomJournalWorkspace } from "@/components/femtech/SymptomJournalWorkspace";

export const metadata: Metadata = {
  title: "Symptom Journal",
  description:
    "Personal Symptom Journal in WellHer FemTech to log daily symptoms, severity levels, and personal notes.",
};

async function AuthenticatedSymptomJournalContent() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/femtech/symptoms");
  }

  return <SymptomJournalWorkspace />;
}

export default function FemtechSymptomsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 pb-8">
          <div className="h-10 w-40 rounded-full bg-[#F6E4E6] animate-pulse" />
          <div className="h-24 w-2/3 rounded-3xl border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="h-[560px] rounded-[2rem] border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse lg:col-span-7" />
            <div className="h-[560px] rounded-[2rem] border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse lg:col-span-5" />
          </div>
        </div>
      }
    >
      <AuthenticatedSymptomJournalContent />
    </Suspense>
  );
}
