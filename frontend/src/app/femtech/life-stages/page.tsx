import type { Metadata } from "next";
import { FemtechLifeStagesWorkspace } from "@/components/femtech/FemtechLifeStagesWorkspace";

export const metadata: Metadata = {
  title: "Life Stages | FemTech",
  description:
    "Explore general education about puberty, reproductive years, pregnancy, postpartum, perimenopause, and menopause.",
};

export default function FemtechLifeStagesPage() {
  return <FemtechLifeStagesWorkspace />;
}
