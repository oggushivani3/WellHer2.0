import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getLifeStageBySlug,
  LIFE_STAGES,
} from "@/lib/mentalwellbeing/lifeStageData";
import { LifeStageDetailClient } from "@/components/mentalwellbeing/life-stage/LifeStageDetailClient";

interface StagePageProps {
  params: Promise<{ stage: string }>;
}

export async function generateStaticParams() {
  return LIFE_STAGES.map((s) => ({ stage: s.slug }));
}

export async function generateMetadata({
  params,
}: StagePageProps): Promise<Metadata> {
  const { stage: slug } = await params;
  const stage = getLifeStageBySlug(slug);
  if (!stage) {
    return { title: "Life Stage Not Found" };
  }
  return {
    title: `${stage.cardTitle} — ${stage.pageTitle}`,
    description: stage.subtitle,
  };
}

export default async function LifeStageDetailPage({ params }: StagePageProps) {
  const { stage: slug } = await params;
  const stage = getLifeStageBySlug(slug);
  if (!stage) {
    notFound();
  }

  return <LifeStageDetailClient stage={stage} />;
}
