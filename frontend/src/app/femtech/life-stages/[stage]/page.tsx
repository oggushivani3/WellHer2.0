import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FemtechLifeStageDetail } from "@/components/femtech/FemtechLifeStageDetail";
import {
  LIFE_STAGE_ORDER,
  LIFE_STAGES_LOCALES,
  isLifeStageId,
} from "@/components/femtech/lifeStagesData";

type LifeStagePageProps = {
  params: Promise<{ stage: string }>;
};

export function generateStaticParams() {
  return LIFE_STAGE_ORDER.map((stage) => ({ stage }));
}

export async function generateMetadata({
  params,
}: LifeStagePageProps): Promise<Metadata> {
  const { stage } = await params;
  if (!isLifeStageId(stage)) {
    return { title: "Life Stages | FemTech" };
  }
  return {
    title: `${LIFE_STAGES_LOCALES.en.stages[stage].title} | FemTech`,
    description: LIFE_STAGES_LOCALES.en.stages[stage].introduction,
  };
}

export default async function FemtechLifeStagePage({
  params,
}: LifeStagePageProps) {
  const { stage } = await params;
  if (!isLifeStageId(stage)) notFound();

  return <FemtechLifeStageDetail stageId={stage} />;
}
