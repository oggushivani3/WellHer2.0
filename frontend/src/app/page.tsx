import Link from "next/link";
import {
  ArrowRight,
  HeartPulse,
  Leaf,
  Lock,
  Salad,
  ShieldCheck,
  SmilePlus,
  Sparkles,
  UserCheck,
} from "lucide-react";

const MODULES = [
  {
    name: "NutriTech",
    tagline: "Nutrition & meal assistance",
    description:
      "Log daily meals, track macros and water intake, explore life-stage nutrition guidance, plan budget-friendly meals, and get AI-assisted ideas tailored to you.",
    href: "/nutritech",
    highlights: [
      "Daily food diary & hydration tracker",
      "Life-stage & trimester-aware guidance",
      "AI Meal Assistant & Food Scanner",
      "History charts, emoji calendar & streaks",
    ],
    badgeBg: "bg-sage-soft text-sage-dark border-sage-border",
    cardBg: "bg-surface border-sage-border/80",
    accentBar: "bg-sage",
    iconWrap: "bg-sage-soft text-sage-dark border-sage-border",
    linkColor: "text-sage-dark hover:text-sage",
    icon: Salad,
  },
  {
    name: "FemTech",
    tagline: "Reproductive health information",
    description:
      "A dedicated, independent space for women's reproductive and related health resources—seamlessly connected to your shared WellHer account and privacy controls.",
    href: "/femtech",
    highlights: [
      "Dedicated independent module space",
      "Shared WellHer login & user profile",
      "Consistent calm design system",
      "Isolated APIs & data ownership",
    ],
    badgeBg: "bg-blush-soft text-blush-dark border-blush-border",
    cardBg: "bg-surface border-blush-border/80",
    accentBar: "bg-blush",
    iconWrap: "bg-blush-soft text-blush-dark border-blush-border",
    linkColor: "text-blush-dark hover:text-blush",
    icon: HeartPulse,
  },
  {
    name: "Mental Wellbeing",
    tagline: "Emotional support & calm",
    description:
      "A warm, supportive space designed for mental wellness and emotional care—built independently inside WellHer with unified authentication and navigation.",
    href: "/mentalwellbeing",
    highlights: [
      "Dedicated independent module space",
      "Shared WellHer login & user profile",
      "Consistent calm design system",
      "Isolated APIs & data ownership",
    ],
    badgeBg: "bg-peach-soft text-peach-dark border-peach-border",
    cardBg: "bg-surface border-peach-border/80",
    accentBar: "bg-peach",
    iconWrap: "bg-peach-soft text-peach-dark border-peach-border",
    linkColor: "text-peach-dark hover:text-peach",
    icon: SmilePlus,
  },
];

const PLATFORM_HIGHLIGHTS = [
  {
    title: "One unified profile",
    description:
      "Sign up once and move effortlessly across NutriTech, FemTech, and Mental Wellbeing without juggling accounts.",
    icon: UserCheck,
    tone: "bg-sage-soft text-sage-dark border-sage-border",
  },
  {
    title: "Kind, realistic tracking",
    description:
      "Built around consistency and nourishment—never restrictive eating, shame, or perfection pressure.",
    icon: Leaf,
    tone: "bg-peach-soft text-peach-dark border-peach-border",
  },
  {
    title: "AI-assisted, human-first",
    description:
      "Server-side AI suggestions support meal planning and swaps while keeping verified food data and your confirmation first.",
    icon: Sparkles,
    tone: "bg-blush-soft text-blush-dark border-blush-border",
  },
  {
    title: "Private by design",
    description:
      "Encrypted password hashing, protected API routes, user-scoped data access, and consent controls built into the foundation.",
    icon: ShieldCheck,
    tone: "bg-cream-soft text-ink border-line-strong",
  },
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
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-line">
        {/* Soft pastel ambient washes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-sage-soft/90 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 right-0 h-96 w-96 rounded-full bg-blush-soft/80 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-1/3 h-72 w-72 rounded-full bg-peach-soft/80 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface/90 px-4 py-1.5 text-xs font-medium text-ink-muted shadow-sm">
                <span className="h-2 w-2 rounded-full bg-sage" />
                Personalised women&apos;s health &amp; wellness
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-ink leading-[1.1]">
                Gentle care for your{" "}
                <span className="text-sage-dark">body</span>,{" "}
                <span className="text-blush-dark">health</span>, and{" "}
                <span className="text-peach-dark">mind</span>.
              </h1>

              <p className="text-base sm:text-lg text-ink-muted max-w-2xl leading-relaxed">
                WellHer brings three thoughtful wellness spaces together in one
                calm platform: <strong className="font-semibold text-ink">NutriTech</strong>{" "}
                for everyday nutrition, <strong className="font-semibold text-ink">FemTech</strong>{" "}
                for reproductive health information, and{" "}
                <strong className="font-semibold text-ink">Mental Wellbeing</strong>{" "}
                for emotional support—all connected through one private account.
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-sage px-7 py-3.5 text-sm font-semibold text-white shadow-soft hover:bg-sage-dark transition-colors"
                >
                  Create free account
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-line-strong bg-surface px-7 py-3.5 text-sm font-semibold text-ink hover:bg-cream-soft transition-colors"
                >
                  Log in to WellHer
                </Link>
              </div>

              <p className="flex items-center gap-2 text-xs text-ink-soft pt-1">
                <Lock className="h-3.5 w-3.5 shrink-0" />
                Your health data stays private, user-owned, and never sold.
              </p>
            </div>

            {/* Right visual preview card */}
            <div className="lg:col-span-5">
              <div className="rounded-[2rem] border border-line bg-surface/95 p-6 sm:p-7 shadow-soft space-y-5">
                <div className="flex items-center justify-between border-b border-line pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
                      Your wellness space
                    </p>
                    <p className="font-display text-xl font-semibold text-ink mt-0.5">
                      Three modules, one calm home
                    </p>
                  </div>
                  <span className="h-10 w-10 rounded-2xl bg-cream-soft border border-line flex items-center justify-center text-sage-dark">
                    <Sparkles className="h-5 w-5" />
                  </span>
                </div>

                <div className="space-y-3">
                  <Link
                    href="/nutritech"
                    className="flex items-center gap-4 rounded-2xl border border-sage-border bg-sage-soft/70 p-4 hover:bg-sage-soft transition-colors"
                  >
                    <div className="h-11 w-11 shrink-0 rounded-2xl bg-surface border border-sage-border flex items-center justify-center text-sage-dark">
                      <Salad className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink">NutriTech</p>
                      <p className="text-xs text-ink-muted truncate">
                        Meals, hydration, life-stage &amp; AI assistant
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-sage-dark shrink-0" />
                  </Link>

                  <Link
                    href="/femtech"
                    className="flex items-center gap-4 rounded-2xl border border-blush-border bg-blush-soft/70 p-4 hover:bg-blush-soft transition-colors"
                  >
                    <div className="h-11 w-11 shrink-0 rounded-2xl bg-surface border border-blush-border flex items-center justify-center text-blush-dark">
                      <HeartPulse className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink">FemTech</p>
                      <p className="text-xs text-ink-muted truncate">
                        Reproductive &amp; women&apos;s health information
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-blush-dark shrink-0" />
                  </Link>

                  <Link
                    href="/mentalwellbeing"
                    className="flex items-center gap-4 rounded-2xl border border-peach-border bg-peach-soft/70 p-4 hover:bg-peach-soft transition-colors"
                  >
                    <div className="h-11 w-11 shrink-0 rounded-2xl bg-surface border border-peach-border flex items-center justify-center text-peach-dark">
                      <SmilePlus className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink">
                        Mental Wellbeing
                      </p>
                      <p className="text-xs text-ink-muted truncate">
                        Emotional support &amp; mindful balance
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-peach-dark shrink-0" />
                  </Link>
                </div>

                {/* Playful emoji indicator preview */}
                <div className="rounded-2xl border border-line bg-cream/80 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-soft mb-2">
                    NutriTech weekly reflection style
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {EMOJI_LEGEND.map((item) => (
                      <span
                        key={item.label}
                        title={item.label}
                        className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-line px-2.5 py-1 text-xs text-ink-muted"
                      >
                        <span>{item.emoji}</span>
                        <span className="hidden sm:inline">{item.label}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Purpose / Platform Highlights */}
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-2xl space-y-3 mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-dark">
            Why WellHer
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
            Designed to feel supportive, clear, and trustworthy
          </h2>
          <p className="text-base text-ink-muted leading-relaxed">
            Women&apos;s health needs change across every stage of life. WellHer
            gives each pillar its own dedicated space while keeping your profile
            and privacy simple.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PLATFORM_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-3xl border border-line bg-surface p-6 shadow-card space-y-3.5"
              >
                <div
                  className={`h-11 w-11 rounded-2xl border flex items-center justify-center ${item.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Three Modules Showcase */}
      <section className="border-y border-line bg-cream-soft/50">
        <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blush-dark">
              Explore WellHer
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
              Three independent modules, one unified experience
            </h2>
            <p className="text-base text-ink-muted leading-relaxed">
              Each module has its own accent colour, routes, and backend APIs—so
              every area of your wellbeing gets focused care without clutter.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <article
                  key={mod.name}
                  className={`relative overflow-hidden rounded-3xl border ${mod.cardBg} p-7 shadow-card hover:shadow-hover transition-shadow flex flex-col`}
                >
                  <div
                    className={`absolute top-0 inset-x-0 h-1.5 ${mod.accentBar}`}
                  />

                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div
                      className={`h-12 w-12 rounded-2xl border flex items-center justify-center ${mod.iconWrap}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${mod.badgeBg}`}
                    >
                      {mod.tagline}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-semibold text-ink mb-2">
                    {mod.name}
                  </h3>
                  <p className="text-sm text-ink-muted leading-relaxed mb-6">
                    {mod.description}
                  </p>

                  <ul className="space-y-2.5 mb-7 flex-1">
                    {mod.highlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-center gap-2.5 text-sm text-ink"
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full shrink-0 ${mod.accentBar}`}
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={mod.href}
                    className={`inline-flex items-center gap-2 text-sm font-semibold ${mod.linkColor} transition-colors mt-auto`}
                  >
                    Open {mod.name}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Closing CTA Banner */}
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="rounded-[2rem] border border-line bg-gradient-to-br from-sage-soft via-cream to-blush-soft p-8 sm:p-12 text-center shadow-soft space-y-5">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink max-w-2xl mx-auto">
            Ready to build a calmer daily wellness routine?
          </h2>
          <p className="text-base text-ink-muted max-w-xl mx-auto leading-relaxed">
            Start with one secure WellHer account and explore nutrition
            tracking, meal ideas, and personalised wellness tools at your own
            pace.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-sage px-7 py-3.5 text-sm font-semibold text-white hover:bg-sage-dark shadow-sm transition-colors"
            >
              Sign up free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-full border border-line-strong bg-surface px-7 py-3.5 text-sm font-semibold text-ink hover:bg-cream-soft transition-colors"
            >
              Log in
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
