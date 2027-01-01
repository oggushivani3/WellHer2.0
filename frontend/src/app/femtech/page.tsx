import type { Metadata } from "next";
import { FemtechOverview } from "@/components/femtech/FemtechOverview";

export const metadata: Metadata = {
  title: "FemTech",
  description:
    "Learn about menstrual and reproductive health, explore life stages, and access your private FemTech tracking spaces.",
};

export default function FemtechPage() {
  return <FemtechOverview />;
}
