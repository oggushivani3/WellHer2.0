import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { isGrokConfigured } from "@/lib/nutriher/grok";
import { NutriHerShell } from "@/components/nutriher/NutriHerShell";
import { WasteReductionClient } from "@/components/nutriher/WasteReductionClient";

export const metadata: Metadata = {
  title: "Food Waste Reduction AI | NutriHer",
};

async function Content() {
  const session = await auth();
  return (
    <NutriHerShell isPreview={!session?.user?.id}>
      <WasteReductionClient
        isPreview={!session?.user?.id}
        grokConfigured={isGrokConfigured()}
      />
    </NutriHerShell>
  );
}

export default function FoodWasteReductionPage() {
  return (
    <Suspense fallback={<div className="p-10 animate-pulse">Loading...</div>}>
      <Content />
    </Suspense>
  );
}
