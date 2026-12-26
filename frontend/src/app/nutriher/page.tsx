import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Leaf } from "lucide-react";
import { auth } from "@/lib/auth";
import { NutriHerShell } from "@/components/nutriher/NutriHerShell";
import {
  BotanicalBranchAccent,
  ClayBookEmblem,
  ClayBotEmblem,
  ClayCameraEmblem,
  ClayChartEmblem,
  ClayDropletEmblem,
  ClayHeartEmblem,
  ClayLotusEmblem,
  ClayRecycleEmblem,
  ClaySearchEmblem,
  ClaySpiceBowlEmblem,
  ClaySproutEmblem,
  ClaySwapEmblem,
  ClayWalletEmblem,
} from "@/components/common/BotanicalIllustrations";

export const metadata: Metadata = {
  title: "NutriHer — 12 Nutrition Features",
  description:
    "Explore all 12 Botanical Bloom NutriHer women's nutrition features inside WellHer.",
};

const FEATURE_CARDS = [
  {
    num: 1,
    title: "Smart Life-Stage Personalization",
    desc: "Personalizes nutrition tips & food ideas according to your selected life stage and profile.",
    href: "/nutriher/smart-life-stage",
    Emblem: ClaySproutEmblem,
    cardBg: "from-[#d1fae5]/85 via-white to-[#fff9f5] border-[#a7f3d0]",
    pill: "bg-white/90 text-[#347d69] border-[#a7f3d0]",
  },
  {
    num: 2,
    title: "Indian Food Intelligence",
    desc: "Regional Indian foods, katori/roti portions, iron tips, and everyday alternatives.",
    href: "/nutriher/indian-food-intelligence",
    Emblem: ClaySpiceBowlEmblem,
    cardBg: "from-[#ffd6c2]/75 via-white to-[#fff9f5] border-[#f9bfa3]",
    pill: "bg-white/90 text-[#b65f3d] border-[#f9bfa3]",
  },
  {
    num: 3,
    title: "Nutrient Gap Detective",
    desc: "Highlights underrepresented nutrients in your logs and suggests suitable everyday foods.",
    href: "/nutriher/nutrient-gap-detective",
    Emblem: ClaySearchEmblem,
    cardBg: "from-[#e8f3fe]/90 via-white to-[#fff9f5] border-[#bedbf9]",
    pill: "bg-white/90 text-[#376fb5] border-[#bedbf9]",
  },
  {
    num: 4,
    title: "AI Food Scanner",
    desc: "Upload a meal photo for estimated nutrition values (requires confirmation before saving).",
    href: "/nutriher/ai-food-scanner",
    Emblem: ClayCameraEmblem,
    cardBg: "from-[#fce7f3]/90 via-white to-[#fff9f5] border-[#f9a8d4]",
    pill: "bg-white/90 text-[#a84077] border-[#f9a8d4]",
  },
  {
    num: 5,
    title: "Personalized AI Nutrition Companion",
    desc: "Ask AI, generate a meal plan, or modify your meal using your profile context.",
    href: "/nutriher/ai-companion",
    Emblem: ClayBotEmblem,
    cardBg: "from-[#e9d5ff]/80 via-white to-[#fff9f5] border-[#d8b4fe]",
    pill: "bg-white/90 text-[#6d46a3] border-[#d8b4fe]",
  },
  {
    num: 6,
    title: "Smart Budget Meal Planner",
    desc: "Daily & weekly affordable meal plans with ingredient principles (no invented prices).",
    href: "/nutriher/budget-meal-planner",
    Emblem: ClayWalletEmblem,
    cardBg: "from-[#d1fae5]/80 via-white to-[#e9d5ff]/30 border-[#a7f3d0]",
    pill: "bg-white/90 text-[#347d69] border-[#a7f3d0]",
  },
  {
    num: 7,
    title: "Motherhood Nutrition Journey",
    desc: "Separate 1st/2nd/3rd trimester, postpartum recovery, and breastfeeding guides.",
    href: "/nutriher/motherhood-journey",
    Emblem: ClayLotusEmblem,
    cardBg: "from-[#fce7f3]/85 via-white to-[#ffd6c2]/35 border-[#f9a8d4]",
    pill: "bg-white/90 text-[#a84077] border-[#f9a8d4]",
  },
  {
    num: 8,
    title: "Nutrition & Mood Connection",
    desc: "Track mood, energy, and sleep alongside meals and hydration to spot gentle patterns.",
    href: "/nutriher/nutrition-mood-connection",
    Emblem: ClayHeartEmblem,
    cardBg: "from-[#ffd6c2]/75 via-white to-[#fce7f3]/40 border-[#f9bfa3]",
    pill: "bg-white/90 text-[#b65f3d] border-[#f9bfa3]",
  },
  {
    num: 9,
    title: "Smart Food Substitution",
    desc: "Filterable ingredient swaps matching nutrition value, dietary needs, and budget tier.",
    href: "/nutriher/smart-substitution",
    Emblem: ClaySwapEmblem,
    cardBg: "from-[#d1fae5]/85 via-white to-[#fff9f5] border-[#a7f3d0]",
    pill: "bg-white/90 text-[#347d69] border-[#a7f3d0]",
  },
  {
    num: 10,
    title: "Weekly Nutrition Intelligence Report",
    desc: "Interactive charts, 7-day emoji reflection tracker, streaks, CSV download & print.",
    href: "/nutriher/weekly-report",
    Emblem: ClayChartEmblem,
    cardBg: "from-[#e9d5ff]/80 via-white to-[#fce7f3]/35 border-[#d8b4fe]",
    pill: "bg-white/90 text-[#6d46a3] border-[#d8b4fe]",
  },
  {
    num: 11,
    title: "Food Waste Reduction AI",
    desc: "Zero-waste recipes prioritizing items nearing expiry and staples on hand.",
    href: "/nutriher/food-waste-reduction",
    Emblem: ClayRecycleEmblem,
    cardBg: "from-[#d1fae5]/90 via-white to-[#ffd6c2]/25 border-[#a7f3d0]",
    pill: "bg-white/90 text-[#347d69] border-[#a7f3d0]",
  },
  {
    num: 12,
    title: "Nutrition Knowledge Hub",
    desc: "Interactive Myth vs. Fact cards and calm women's nutrition education articles.",
    href: "/nutriher/knowledge-hub",
    Emblem: ClayBookEmblem,
    cardBg: "from-[#e8f3fe]/90 via-white to-[#fce7f3]/35 border-[#bedbf9]",
    pill: "bg-white/90 text-[#376fb5] border-[#bedbf9]",
  },
];

async function NutriHerHubContent() {
  const session = await auth();
  const isPreview = !session?.user?.id;

  return (
    <NutriHerShell isPreview={isPreview}>
      <div className="space-y-7">
        {/* Lush Botanical Bloom Hero with Floating 3D Isometric Nutrition Illustration */}
        <section className="relative overflow-hidden rounded-[2.25rem] border border-[#f9a8d4]/60 bg-gradient-to-br from-[#d1fae5]/75 via-[#fff9f5] to-[#e9d5ff]/65 p-6 sm:p-9 shadow-soft">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -left-10 h-48 w-48 rounded-full bg-[#fce7f3]/90 blur-3xl animate-pulse-ring"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 right-8 h-52 w-52 rounded-full bg-[#d1fae5]/80 blur-3xl animate-float-slow"
          />
          <BotanicalBranchAccent className="pointer-events-none absolute -top-3 -right-3 w-28 h-28 opacity-75 animate-botanical-sway hidden sm:block" />

          <div className="relative grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
            <div className="xl:col-span-7 space-y-4 animate-fade-up">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-[#a7f3d0] px-3.5 py-1.5 text-xs font-semibold text-[#347d69] shadow-xs">
                <Leaf className="h-3.5 w-3.5" />
                Botanical Bloom · 12 Nutrition Features
              </span>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-[#56345f] leading-tight">
                Complete women&apos;s{" "}
                <span className="text-[#347d69]">nutrition studio</span>
              </h1>
              <p className="text-sm sm:text-base text-ink-muted max-w-xl leading-relaxed">
                Explore interactive Indian food guides, pastel life-stage care,
                gentle gap tracking, smart swaps, weekly charts, and AI-powered
                wellness ideas—all connected to your private WellHer profile.
              </p>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link
                  href="/nutriher/smart-life-stage"
                  className="inline-flex items-center gap-2 min-h-[44px] rounded-full bg-[#347d69] text-white px-5 text-sm font-semibold shadow-card hover:bg-[#266151] transition-all duration-200 hover:-translate-y-0.5"
                >
                  Start Life-Stage Care
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/nutriher/weekly-report"
                  className="inline-flex items-center gap-2 min-h-[44px] rounded-full bg-white/90 border border-[#f9a8d4] text-[#56345f] px-5 text-sm font-semibold hover:bg-[#fce7f3] transition-colors"
                >
                  View Weekly Report
                </Link>
              </div>
            </div>

            {/* Animated Floating 3D Isometric Nutrition Graphic */}
            <div className="xl:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-[360px] aspect-square rounded-[2rem] overflow-hidden border-2 border-white shadow-hover bg-[#effaf1] animate-float-slow">
                <Image
                  src="/images/bloom-isometric-nutrition.jpg"
                  alt="Isometric pastel 3D wellness illustration showing healthy food plate, nutrition progress phone screens, meditation, and exercise"
                  fill
                  priority
                  sizes="(max-width: 1280px) 80vw, 360px"
                  className="object-cover"
                />
              </div>

              {/* Cute floating 3D badges orbiting gently */}
              <div className="hidden sm:flex items-center gap-2 absolute -bottom-3 -left-2 rounded-2xl bg-white/95 border border-[#a7f3d0] px-3 py-2 shadow-card animate-float-delayed">
                <ClaySproutEmblem className="w-8 h-8" />
                <div className="leading-tight">
                  <p className="text-[11px] font-bold text-[#56345f]">12 Tools</p>
                  <p className="text-[10px] text-[#347d69] font-medium">All connected</p>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-1.5 absolute -top-2 -right-2 rounded-2xl bg-white/95 border border-[#bedbf9] px-3 py-2 shadow-card animate-gentle-bounce">
                <ClayDropletEmblem className="w-7 h-7" />
                <p className="text-[11px] font-bold text-[#4a89d6]">Hydrate</p>
              </div>
            </div>
          </div>
        </section>

        {/* 12 Pastel 3D Animated Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {FEATURE_CARDS.map((card, idx) => {
            const Emblem = card.Emblem;
            return (
              <Link
                key={card.href}
                href={card.href}
                style={{ animationDelay: `${(idx % 6) * 60}ms` }}
                className={`group rounded-[1.85rem] border bg-gradient-to-br p-5 sm:p-6 shadow-card bloom-card-3d flex flex-col justify-between gap-4 animate-fade-up ${card.cardBg}`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="bloom-emblem h-16 w-16 rounded-2xl bg-white/90 border border-white shadow-sm flex items-center justify-center">
                      <Emblem className="w-12 h-12" />
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold shadow-xs ${card.pill}`}
                    >
                      #{card.num}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="font-display text-lg font-bold text-[#56345f] group-hover:text-[#347d69] transition-colors leading-snug">
                      {card.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#347d69]">
                  Explore feature
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </NutriHerShell>
  );
}

export default function NutriHerHubPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 animate-pulse">
          <div className="h-64 rounded-[2.25rem] bg-[#d1fae5]/50 border border-[#f9a8d4]/40" />
        </div>
      }
    >
      <NutriHerHubContent />
    </Suspense>
  );
}
