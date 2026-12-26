import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { NutriHerShell } from "@/components/nutriher/NutriHerShell";
import { SmartSubstitutionClient } from "@/components/nutriher/SmartSubstitutionClient";

export const metadata: Metadata = {
  title: "Smart Food Substitution | NutriHer",
};

async function Content() {
  const session = await auth();
  return (
    <NutriHerShell isPreview={!session?.user?.id}>
      <SmartSubstitutionClient />
    </NutriHerShell>
  );
}

export default function SmartSubstitutionPage() {
  return (
    <Suspense fallback={<div className="p-10 animate-pulse">Loading...</div>}>
      <Content />
    </Suspense>
  );
}
