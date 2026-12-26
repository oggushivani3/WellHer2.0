import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { NutriHerShell } from "@/components/nutriher/NutriHerShell";
import { KnowledgeHubClient } from "@/components/nutriher/KnowledgeHubClient";

export const metadata: Metadata = {
  title: "Nutrition Knowledge Hub | NutriHer",
};

async function Content() {
  const session = await auth();
  return (
    <NutriHerShell isPreview={!session?.user?.id}>
      <KnowledgeHubClient />
    </NutriHerShell>
  );
}

export default function KnowledgeHubPage() {
  return (
    <Suspense fallback={<div className="p-10 animate-pulse">Loading...</div>}>
      <Content />
    </Suspense>
  );
}
