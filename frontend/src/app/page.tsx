import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Heart,
  HeartPulse,
  Leaf,
  Salad,
  ShieldCheck,
  SmilePlus,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { HeroCarousel } from "@/components/common/HeroCarousel";
import { InteractivePreview } from "@/components/common/InteractivePreview";
import { Reveal } from "@/components/common/Reveal";

const MODULES = [
  {
    name: "NutriTech",
    tagline: "Nutrition & meal care",
    description:
      "Log daily meals, track macros and water intake, explore life-stage nutrition guidance, plan budget-friendly meals, and get AI-assisted ideas tailored to you.",
    href: "/nutritech",
    image: "/images/module-nutritech.jpg",
    imageAlt:
      "Fresh homemade idlis with sambar, coconut chutney, berries, and mint water",
    highlights: [
      "Daily food diary & hydration tracker",
      "Life-stage & trimester-aware guidance",
      "AI Meal Assistant & Food Scanner",
      "History charts, emoji calendar & streaks",
    ],
    badgeBg: "bg-sage-soft text-sage-dark border-sage-border",
    cardBorder: "border-sage-border/80 hover:border-sage",
    dotColor: "bg-sage",
    btnBg: "bg-sage-soft text-sage-dark hover:bg-sage hover:text-white border-sage-border",
    icon: Salad,
  },
  {
    name: "FemTech",
    tagline: "Reproductive health",
    description:
      "A dedicated, independent space for women's reproductive and related health resources—seamlessly connected to your shared WellHer account and privacy controls.",
    href: "/femtech",
    image: "/images/module-femtech.jpg",
    imageAlt:
      "Soft pink garden roses, rose-hibiscus herbal tea, linen cloth, and a cream wellness journal",
    highlights: [
      "Dedicated independent module space",
      "Shared WellHer login & user profile",
      "Consistent soft-blush design system",
      "Isolated APIs & data ownership",
    ],
    badgeBg: "bg-berry-soft text-berry-dark border-berry-border",
    cardBorder: "border-berry-border/80 hover:border-berry",
    dotColor: "bg-berry",
    btnBg: "bg-berry-soft text-berry-dark hover:bg-berry hover:text-white border-berry-border",
    icon: HeartPulse,
  },
  {
    name: "Mental Wellbeing",
    tagline: "Calm & emotional support",
    description:
      "A warm, supportive space designed for mental wellness and emotional care—built independently inside WellHer with unified authentication and navigation.",
    href: "/mentalwellbeing",
    image: "/images/module-mental.jpg",
    imageAlt:
      "Peaceful smiling young woman in a pastel blush knit cardigan enjoying warm tea beside a sunlit window",
    highlights: [
      "Dedicated independent module space",
      "Shared WellHer login & user profile",
      "Consistent soft-blush design system",
      "Isolated APIs & data ownership",
    ],
    badgeBg: "bg-peach-soft text-peach-dark border-peach-border",
    cardBorder: "border-peach-border/80 hover:border-peach",
    dotColor: "bg-peach",
    btnBg: "bg-peach-soft text-peach-dark hover:bg-peach hover:text-white border-peach-border",
    icon: SmilePlus,
  },
];

const PLATFORM_HIGHLIGHTS = [
  {
    title: "One unified profile",
    description:
      "Sign up once and move effortlessly across NutriTech, FemTech, and Mental Wellbeing without juggling accounts.",
    icon: UserCheck,
    tone: "bg-berry-soft text-berry-dark border-berry-border",
  },
  {
    title: "Kind, realistic tracking",
    description:
      "Built around consistency and nourishment—never restrictive eating, shame, or perfection pressure.",
    icon: Leaf,
    tone: "bg-sage-soft text-sage-dark border-sage-border",
  },
  {
    title: "AI-assisted, human-first",
    description:
      "Server-side AI suggestions support meal planning and swaps while keeping verified food data and your confirmation first.",
    icon: Sparkles,
    tone: "bg-lavender-soft text-lavender-dark border-lavender-border",
  },
  {
    title: "Private by design",
    description:
      "Encrypted password hashing, protected API routes, user-scoped data access, and consent controls built into the foundation.",
    icon: ShieldCheck,
    tone: "bg-sky-soft text-sky border-sky-border",
  },
];

const LIFE_STAGES = [
  "Childhood",
  "Adolescence",
  "Adulthood",
  "Pregnancy",
  "Breastfeeding",
  "Older Adulthood",
];

const EMOJI_LEGEND = [
  { emoji: "🥦✨", label: "Balanced logged day" },
  { emoji: "🥹🥣", label: "Needs more attention" },
  { emoji: "🍕🎉", label: "Less nutrient-dense day" },
  { emoji: "🕵️‍♀️📭", label: "No entries recorded" },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Full-bleed animated background image hero with words floating on theme */}
      <HeroCarousel />

      {/* Interactive Nutrition & Water Intake Snapshot */}
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-berry-dark">
                Inside WellHer
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
                Real wellness tools that feel gentle and joyful
              </h2>
              <p className="text-base text-ink-muted leading-relaxed">
                Click the water glasses below to see your daily hydration goal
                ring respond in real time.
              </p>
            </div>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 self-start md:self-auto rounded-full bg-berry-soft border border-berry-border px-5 py-2.5 text-sm font-semibold text-berry-dark hover:bg-berry hover:text-white transition-colors"
            >
              Start tracking yours
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>

        <Reveal delayMs={100}>
          <InteractivePreview />
        </Reveal>
      </section>

      {/* Three Photorealistic Module Cards */}
      <section className="border-y border-line bg-gradient-to-b from-surface/70 via-berry-soft/45 to-lavender-soft/35">
        <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <Reveal>
            <div className="max-w-2xl space-y-2.5 mb-12">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-berry-dark">
                Explore WellHer
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
                Three dedicated spaces, one calm experience
              </h2>
              <p className="text-base text-ink-muted leading-relaxed">
                Each pillar has its own photography, routes, and backend APIs—all
                powered by your single private WellHer account.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {MODULES.map((mod, idx) => {
              const Icon = mod.icon;
              return (
                <Reveal
                  key={mod.name}
                  delayMs={idx * 100}
                  className={
                    idx === MODULES.length - 1
                      ? "md:col-span-2 lg:col-span-1"
                      : ""
                  }
                >
                  <article
                    className={`group h-full overflow-hidden rounded-[2rem] border bg-surface ${mod.cardBorder} shadow-card card-lift flex flex-col`}
                  >
                    {/* Real Editorial Photo */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <Image
                        src={mod.image}
                        alt={mod.imageAlt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#32123b]/30 via-transparent to-transparent"
                      />
                      <span
                        className={`absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full border backdrop-blur-md px-3.5 py-1 text-[11px] font-semibold shadow-xs ${mod.badgeBg}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {mod.tagline}
                      </span>
                    </div>

                    {/* Card Body */}
                    <div className="p-6 sm:p-7 flex flex-col flex-1">
                      <h3 className="font-display text-2xl font-semibold text-ink mb-2">
                        {mod.name}
                      </h3>
                      <p className="text-sm text-ink-muted leading-relaxed mb-5">
                        {mod.description}
                      </p>

                      <ul className="space-y-2 mb-6 flex-1">
                        {mod.highlights.map((point) => (
                          <li
                            key={point}
                            className="flex items-center gap-2.5 text-sm text-ink"
                          >
                            <span
                              className={`h-2 w-2 rounded-full shrink-0 ${mod.dotColor}`}
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>

                      <Link
                        href={mod.href}
                        className={`inline-flex items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${mod.btnBg}`}
                      >
                        Open {mod.name}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Real Lifestyle Photo Split — Life-Stage Nutrition & Emoji Reflections */}
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <Reveal className="lg:col-span-6">
            <div className="relative rounded-[2.25rem] border-2 border-white bg-gradient-to-br from-peach-soft via-surface to-berry-soft p-3 shadow-soft">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[1.75rem]">
                <Image
                  src="/images/lifestyle-salad.jpg"
                  alt="Smiling young woman holding a fresh colorful avocado and chickpea salad bowl in a bright sunlit kitchen"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>

              <div className="mt-3 sm:mt-0 sm:absolute sm:-bottom-5 sm:left-5 sm:right-5 lg:right-auto rounded-2xl border border-line bg-surface/95 backdrop-blur-md px-4 py-3 shadow-soft sm:animate-float-slow">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-berry-dark mb-1.5">
                  Kind weekly reflections
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {EMOJI_LEGEND.map((item) => (
                    <span
                      key={item.label}
                      title={item.label}
                      className="inline-flex items-center gap-1 rounded-full bg-cream-soft border border-line px-2.5 py-1 text-xs font-medium text-ink"
                    >
                      <span>{item.emoji}</span>
                      <span className="text-[11px] text-ink-muted sm:hidden xl:inline">
                        {item.label}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={120} className="lg:col-span-6 space-y-6 pt-2 sm:pt-6 lg:pt-0">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-dark">
                Life-Stage Care
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
                Guidance that grows with every chapter of womanhood
              </h2>
              <p className="text-base text-ink-muted leading-relaxed">
                From adolescence to pregnancy, breastfeeding, and older
                adulthood, WellHer never assumes from age alone—you always
                confirm your life stage, dietary preferences, and goals.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {LIFE_STAGES.map((stage, i) => (
                <span
                  key={stage}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition-transform duration-200 hover:-translate-y-0.5 ${
                    i % 3 === 0
                      ? "bg-berry-soft text-berry-dark border-berry-border"
                      : i % 3 === 1
                        ? "bg-sage-soft text-sage-dark border-sage-border"
                        : "bg-lavender-soft text-lavender-dark border-lavender-border"
                  }`}
                >
                  {stage}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {PLATFORM_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-line bg-surface p-4 shadow-xs card-lift flex items-start gap-3"
                  >
                    <span
                      className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${item.tone}`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-ink">
                        {item.title}
                      </h3>
                      <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Closing CTA Banner */}
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20 pt-2 sm:pt-4">
        <Reveal>
          <div className="relative overflow-hidden rounded-[1.75rem] sm:rounded-[2.25rem] border border-berry-border bg-gradient-to-br from-berry-soft via-surface to-lavender-soft p-7 sm:p-12 lg:p-14 text-center shadow-soft space-y-5 animate-gradient-flow">
            <div className="inline-flex items-center gap-2 rounded-full bg-surface/90 border border-berry-border px-4 py-1.5 text-xs font-semibold text-berry-dark shadow-xs">
              <Heart className="h-3.5 w-3.5 text-berry fill-berry" />
              Your Wellness, Our Priority
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-ink max-w-2xl mx-auto leading-tight">
              Ready to begin a calmer, brighter daily routine?
            </h2>
            <p className="text-sm sm:text-base text-ink-muted max-w-xl mx-auto leading-relaxed">
              Create your private WellHer account once and explore nutrition
              tracking, life-stage meal ideas, and holistic wellness tools at
              your own pace.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link
                href="/signup"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] rounded-full bg-gradient-to-r from-berry to-berry-dark px-8 py-3.5 text-sm font-semibold text-white shadow-soft transition-transform duration-200 hover:-translate-y-0.5"
              >
                Sign up free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] rounded-full border border-line-strong bg-surface px-8 py-3.5 text-sm font-semibold text-ink hover:bg-berry-soft transition-colors"
              >
                Log in
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
