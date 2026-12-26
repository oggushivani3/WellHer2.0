import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { isGrokConfigured } from "@/lib/nutriher/grok";
import { NutriHerShell } from "@/components/nutriher/NutriHerShell";
import { FoodScannerClient } from "@/components/nutriher/FoodScannerClient";

export const metadata: Metadata = {
  title: "AI Food Scanner | NutriHer",
};

async function Content() {
  const session = await auth();
  return (
    <NutriHerShell isPreview={!session?.user?.id}>
      <FoodScannerClient
        isPreview={!session?.user?.id}
        grokConfigured={isGrokConfigured()}
      />
    </NutriHerShell>
  );
}

export default function AiFoodScannerPage() {
  return (
    <Suspense fallback={<div className="p-10 animate-pulse">Loading...</div>}>
      <Content />
    </Suspense>
  );
}
