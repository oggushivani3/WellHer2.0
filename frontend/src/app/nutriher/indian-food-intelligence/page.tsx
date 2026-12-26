import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { NutriHerShell } from "@/components/nutriher/NutriHerShell";
import { IndianFoodClient } from "@/components/nutriher/IndianFoodClient";

export const metadata: Metadata = {
  title: "Indian Food Intelligence | NutriHer",
};

async function Content() {
  const session = await auth();
  return (
    <NutriHerShell isPreview={!session?.user?.id}>
      <IndianFoodClient />
    </NutriHerShell>
  );
}

export default function IndianFoodIntelligencePage() {
  return (
    <Suspense fallback={<div className="p-10 animate-pulse">Loading...</div>}>
      <Content />
    </Suspense>
  );
}
