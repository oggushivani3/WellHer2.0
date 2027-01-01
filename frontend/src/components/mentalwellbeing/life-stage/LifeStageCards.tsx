import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Brain,
  Flower2,
  GraduationCap,
  HeartHandshake,
  Sparkles,
} from "lucide-react";
import {
  LIFE_STAGES,
  type LifeStageSlug,
} from "@/lib/mentalwellbeing/lifeStageData";

const STAGE_STYLES: Record<
  Exclude<LifeStageSlug, "midlife-adulthood">,
  {
  image: string;
    cardBg: string;
    avatarRing: string;
    badgeBg: string;
    ageColor: string;
    icon: typeof Sparkles;
    hair: string;
    outfit: string;
    skin: string;
  }
> = {
  childhood: {
    image: "/mentalwellbeing/lifestage-childhood.svg",
    cardBg:
      "bg-gradient-to-br from-[#FFF9FC] to-[#FFF0F6] border-[#F2CDD9] hover:border-[#DEA9BF]",
    avatarRing: "border-[#F2CDD9] bg-[#FFF1F6]",
    badgeBg: "bg-[#FCE9F1] text-[#A44D78] border-[#EFC1D4]",
    ageColor: "text-[#A44D78]",
    icon: Sparkles,
    hair: "#3E263D",
    outfit: "#D97DA1",
    skin: "#F2C8B6",
  },
  adolescence: {
    image: "/mentalwellbeing/lifestage-adolescence.svg",
    cardBg:
      "bg-gradient-to-br from-[#FFF9FC] to-[#F4F8FD] border-[#DCE7F4] hover:border-[#B6CEE8]",
    avatarRing: "border-[#D7E5F5] bg-[#F1F6FC]",
    badgeBg: "bg-[#EBF3FC] text-[#4E74A3] border-[#CFE0F5]",
    ageColor: "text-[#4D789E]",
    icon: GraduationCap,
    hair: "#3E263D",
    outfit: "#91B7D3",
    skin: "#F2C8B6",
  },
  "young-adulthood": {
    image: "/mentalwellbeing/lifestage-adulthood.svg",
    cardBg:
      "bg-gradient-to-br from-[#FFF9FC] to-[#FDF0F6] border-[#F2D4E3] hover:border-[#DFACC7]",
    avatarRing: "border-[#F2D4E3] bg-[#FDF2F7]",
    badgeBg: "bg-[#FCECF4] text-[#B34E7E] border-[#F1C9DC]",
    ageColor: "text-[#9C4974]",
    icon: Sparkles,
    hair: "#4A2D43",
    outfit: "#B78BCB",
    skin: "#EDC1AD",
  },
  "pregnancy-postpartum": {
    image: "/mentalwellbeing/lifestage-pregnancy.svg",
    cardBg:
      "bg-gradient-to-br from-[#FFF9FC] to-[#F7EFFB] border-[#E7D3EF] hover:border-[#CEABD9]",
    avatarRing: "border-[#E6D1EE] bg-[#F7EFFA]",
    badgeBg: "bg-[#F4E9FA] text-[#7D4D99] border-[#DFC7EB]",
    ageColor: "text-[#7B4D96]",
    icon: HeartHandshake,
    hair: "#5A3A50",
    outfit: "#C67FA5",
    skin: "#F0C1AE",
  },
  breastfeeding: {
    image: "/mentalwellbeing/lifestage-breastfeeding.svg",
    cardBg:
      "bg-gradient-to-br from-[#FFF9FC] to-[#FCEEF4] border-[#ECC9D8] hover:border-[#DDA4BE]",
    avatarRing: "border-[#ECC9D8] bg-[#FFF1F6]",
    badgeBg: "bg-[#FCE8F1] text-[#A44D78] border-[#EFC1D4]",
    ageColor: "text-[#A44D78]",
    icon: HeartHandshake,
    hair: "#4D3045",
    outfit: "#D78DAA",
    skin: "#F2C7B3",
  },
  "menopause-older": {
    image: "/mentalwellbeing/lifestage-older-adulthood.svg",
    cardBg:
      "bg-gradient-to-br from-[#FAFCFA] to-[#F1F7F3] border-[#D0E4D7] hover:border-[#A8CEB6]",
    avatarRing: "border-[#D0E4D7] bg-[#F1F8F3]",
    badgeBg: "bg-[#EAF5EE] text-[#3B7352] border-[#C5E0CE]",
    ageColor: "text-[#3D7454]",
    icon: Flower2,
    hair: "#9A8794",
    outfit: "#82A98E",
    skin: "#E8BEA7",
  },
};

export function LifeStageCards() {
  return (
    <section
      aria-labelledby="mw-lifestage-heading"
      className="relative overflow-hidden rounded-3xl border border-white/75 bg-white/65 backdrop-blur-xl p-6 sm:p-8 shadow-[0_16px_40px_-20px_rgba(130,48,98,0.2)] space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#9A68B0] flex items-center gap-1.5">
            <Brain className="h-3.5 w-3.5" aria-hidden="true" />
            HERMind Life-Stage Guide &middot; Interactive 3D Brain
          </p>
          <h2
            id="mw-lifestage-heading"
            className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2245]"
          >
            Understand Your Mind Through Every Stage of Life
          </h2>
          <p className="text-xs sm:text-sm text-[#6E5673] max-w-2xl leading-relaxed">
            Choose your life stage to explore a 3D brain experience, how sleep
            and memory work, and nourishing brain-supportive foods.
          </p>
        </div>

        <Link
          href="/mentalwellbeing/life-stage"
          className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-full border border-[#DFC7E2] bg-white px-4 py-2 text-xs font-semibold text-[#643A78] hover:bg-[#FCEFF5] transition-colors shrink-0"
        >
          Explore More
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 3-Column Horizontal Cute Stage Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {LIFE_STAGES.filter((stage) =>
          [
            "childhood",
            "adolescence",
            "young-adulthood",
            "pregnancy-postpartum",
            "breastfeeding",
            "menopause-older",
          ].includes(stage.slug)
        ).map((stage) => {
          const style =
            STAGE_STYLES[
              stage.slug as Exclude<LifeStageSlug, "midlife-adulthood">
            ] ?? STAGE_STYLES["menopause-older"];
          const StageIcon = style.icon;

          return (
            <Link
              key={stage.slug}
              href={`/mentalwellbeing/life-stage/${stage.slug}`}
              className={`life-stage-card group flex items-start gap-4 rounded-[1.5rem] border p-4 sm:p-5 shadow-[0_8px_22px_-16px_rgba(75,42,82,0.16)] ${style.cardBg}`}
            >
              {/* Left Cute Avatar Box */}
              <div className="relative shrink-0">
                <div
                  className={`cartoon-stage-avatar relative h-20 w-20 sm:h-22 sm:w-22 overflow-hidden rounded-2xl border-2 shadow-xs ${style.avatarRing}`}
                >
                  <Image
                    src={style.image}
                    alt={`Illustration of a woman for ${stage.cardTitle}`}
                    fill
                    sizes="88px"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-1.5 -right-1.5 h-7 w-7 rounded-full border flex items-center justify-center shadow-xs ${style.badgeBg}`}
                >
                  <StageIcon className="h-3.5 w-3.5" />
                </span>
              </div>

              {/* Right Content */}
              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="font-display text-lg font-semibold text-[#3E2245] leading-snug">
                  {stage.cardTitle}
                </h3>
                <p className={`text-xs font-semibold ${style.ageColor}`}>
                  {stage.ageBadge}
                </p>
                <p className="text-xs text-[#614768] leading-relaxed">
                  {stage.shortDescription}
                </p>
                <span className="pt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#9E4E86] group-hover:translate-x-0.5 transition-transform">
                  Explore 3D Brain &amp; Nutrition
                  <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
