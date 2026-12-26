import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { NutriHerShell } from "@/components/nutriher/NutriHerShell";
import { MotherhoodJourneyClient } from "@/components/nutriher/MotherhoodJourneyClient";

export const metadata: Metadata = {
  title: "Motherhood Nutrition Journey | NutriHer",
};

async function Content() {
  const session = await auth();
  return (
    <NutriHerShell isPreview={!session?.user?.id}>
      <MotherhoodJourneyClient />
    </NutriHerShell>
  );
}

export default function MotherhoodJourneyPage() {
  return (
    <Suspense fallback={<div className="p-10 animate-pulse">Loading...</div>}>
      <Content />
    </Suspense>
  );
}
