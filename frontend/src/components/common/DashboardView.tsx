import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Globe,
  HeartPulse,
  Info,
  MailCheck,
  MailWarning,
  Salad,
  Settings2,
  ShieldCheck,
  SmilePlus,
  Sparkles,
  UserCheck,
} from "lucide-react";
import type { DashboardUserSummary } from "@/types/user";
import {
  formatDisplayDate,
  formatShortDate,
  getGreetingForTimezone,
} from "@/lib/date-utils";
import {
  BotanicalBranchAccent,
  ClayLotusEmblem,
} from "@/components/common/BotanicalIllustrations";

interface DashboardViewProps {
  user: DashboardUserSummary;
  isPreview?: boolean;
}

const DASHBOARD_NAV = [
  { label: "Overview", href: "/dashboard", active: true },
  { label: "Profile & Privacy", href: "/complete-profile", active: false },
  { label: "NutriTech", href: "/nutritech", active: false },
  { label: "FemTech", href: "/femtech", active: false },
  { label: "Mental Wellbeing", href: "/mentalwellbeing", active: false },
];

const MODULE_CARDS = [
  {
    name: "NutriTech",
    badge: "Nutrition & meal care",
    statusLabel: "Live · Food Diary & Tracker",
    description:
      "Your gentle space for daily food logging, hydration tracking, life-stage nutrition guidance, meal planning, and AI-assisted swaps.",
    href: "/nutritech",
    image: "/images/module-nutritech-cover.jpg",
    imageAlt:
      "Illustrated woman mindfully enjoying a healthy meal surrounded by fresh fruits, leafy greens, oats, almonds, and wellness ideas",
    tags: ["Food diary", "Water tracker", "Life-stage care", "Meal planner"],
    icon: Salad,
    badgeTone: "bg-sage-soft text-sage-dark border-sage-border",
    statusTone: "text-sage-dark",
    cardBorder: "border-sage-border/80 hover:border-sage",
    tagTone: "bg-sage-soft/75 text-sage-dark border-sage-border/70",
    buttonTone:
      "bg-sage-soft text-sage-dark border-sage-border hover:bg-sage hover:text-white",
  },
  {
    name: "FemTech",
    badge: "Reproductive health",
    statusLabel: "Live · Cycle & Hormones",
    description:
      "A dedicated space for women's reproductive and cycle-related health tools—kept cleanly isolated while sharing your WellHer login.",
    href: "/femtech",
    image: "/images/module-femtech-cover.jpg",
    imageAlt:
      "FemTech wellness illustration with a serene woman, smartphone app, cycle tracker, reproductive health, hormone insights, pregnancy care, mental wellness, and wellness badges",
    tags: ["Cycle calendar", "Symptom journal", "7 languages"],
    icon: HeartPulse,
    badgeTone: "bg-blush-soft text-blush-dark border-blush-border",
    statusTone: "text-blush-dark",
    cardBorder: "border-blush-border/80 hover:border-blush",
    tagTone: "bg-blush-soft/75 text-blush-dark border-blush-border/70",
    buttonTone:
      "bg-blush-soft text-blush-dark border-blush-border hover:bg-blush hover:text-white",
  },
  {
    name: "Mental Wellbeing",
    badge: "Calm & emotional support",
    statusLabel: "Live · Calm & Support",
    description:
      "A supportive space for emotional wellbeing, rest, and mindfulness—developed independently with your unified WellHer account.",
    href: "/mentalwellbeing",
    image: "/images/module-mental-lotus.jpg",
    imageAlt:
      "Woman meditating peacefully in a soft pink lotus-themed wellness room",
    tags: ["Shared auth", "Isolated data", "Calm theme"],
    icon: SmilePlus,
    badgeTone: "bg-peach-soft text-peach-dark border-peach-border",
    statusTone: "text-peach-dark",
    cardBorder: "border-peach-border/80 hover:border-peach",
    tagTone: "bg-peach-soft/75 text-peach-dark border-peach-border/70",
    buttonTone:
      "bg-peach-soft text-peach-dark border-peach-border hover:bg-peach hover:text-white",
  },
];

export function DashboardView({ user, isPreview = false }: DashboardViewProps) {
  const now = new Date();
  const greeting = getGreetingForTimezone(user.timezone, now);
  const todayLabel = formatDisplayDate(user.timezone, now);
  const memberSince = formatShortDate(user.createdAt, user.timezone);
  const verifiedDate = user.emailVerifiedAt
    ? formatShortDate(user.emailVerifiedAt, user.timezone)
    : null;

  const setupChecklist = [
    {
      label: "Create your WellHer account",
      detail: `Joined ${memberSince}`,
      done: true,
      href: null,
    },
    {
      label: "Verify your email address",
      detail: verifiedDate
        ? `Verified on ${verifiedDate}`
        : "Check your inbox for the verification link (requires email delivery setup)",
      done: Boolean(user.emailVerifiedAt),
      href: null,
    },
    {
      label: "Complete your profile & timezone",
      detail: user.profileCompleted
        ? `Saved (${user.timezone})`
        : "Add your preferred name, date of birth, and timezone",
      done: user.profileCompleted,
      href: user.profileCompleted ? null : "/complete-profile",
    },
    {
      label: "Review health data consent",
      detail: user.healthDataConsent
        ? "Enabled for personalised wellness tracking"
        : "Optional — enable anytime inside Profile & Privacy",
      done: user.healthDataConsent,
      href: user.healthDataConsent ? null : "/complete-profile",
    },
  ];

  const completedCount = setupChecklist.filter((item) => item.done).length;
  const setupPercent = Math.round(
    (completedCount / setupChecklist.length) * 100
  );

  const activityRows = [
    {
      name: "NutriTech",
      icon: Salad,
      iconTone: "bg-sage-soft text-sage-dark border-sage-border",
      status: "Live",
      message:
        "Log daily meals, custom foods, water intake, and personal nutrition targets in your private account.",
      href: "/nutritech",
      linkLabel: "Open NutriTech",
    },
    {
      name: "FemTech",
      icon: HeartPulse,
      iconTone: "bg-blush-soft text-blush-dark border-blush-border",
      status: "Live",
      message:
        "Explore your cycle calendar, symptom journal, hormone awareness, monthly insights, and 7-language life stages.",
      href: "/femtech",
      linkLabel: "Open module",
    },
    {
      name: "Mental Wellbeing",
      icon: SmilePlus,
      iconTone: "bg-peach-soft text-peach-dark border-peach-border",
      status: "Live",
      message:
        "Explore mood check-ins, journal, sleep, stress, practices, and the Life-Stage Guide.",
      href: "/mentalwellbeing",
      linkLabel: "Open module",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-10">
      {isPreview && (
        <div className="rounded-3xl border border-berry-border bg-berry-soft/80 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-ink">
          <p className="leading-relaxed">
            <span className="font-semibold text-berry-dark">Preview mode:</span>{" "}
            Viewing the dashboard layout without signing in. Sign in to load your
            real profile, verification status, and saved logs.
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/login?callbackUrl=/dashboard"
              className="inline-flex items-center justify-center min-h-[38px] rounded-full bg-berry px-4 text-xs font-semibold text-white hover:bg-berry-dark transition-colors"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center justify-center min-h-[38px] rounded-full border border-line-strong bg-surface px-4 text-xs font-semibold text-ink hover:bg-cream-soft transition-colors"
            >
              Sign up
            </Link>
          </div>
        </div>
      )}

      {/* Personalized Botanical Bloom Welcome Hero */}
      <section className="relative overflow-hidden rounded-[2.25rem] border border-[#f9a8d4]/60 bg-gradient-to-br from-[#d1fae5]/70 via-[#fff9f5] to-[#e9d5ff]/65 p-6 sm:p-9 lg:p-10 shadow-soft animate-fade-up">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-[#fce7f3]/80 blur-3xl animate-pulse-ring"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 h-56 w-56 rounded-full bg-[#d1fae5]/75 blur-3xl animate-float-slow"
        />
        <BotanicalBranchAccent className="pointer-events-none absolute -bottom-3 right-4 w-32 h-32 opacity-70 animate-botanical-sway hidden md:block" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-[#a7f3d0] px-3.5 py-1 text-xs font-medium text-[#347d69] shadow-xs">
                <CalendarDays className="h-3.5 w-3.5" />
                {todayLabel}
              </span>
              {user.emailVerifiedAt ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d1fae5] border border-[#a7f3d0] px-3 py-1 text-xs font-semibold text-[#266151]">
                  <MailCheck className="h-3.5 w-3.5" />
                  Email verified
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ffd6c2]/80 border border-[#f9bfa3] px-3 py-1 text-xs font-semibold text-[#b65f3d]">
                  <MailWarning className="h-3.5 w-3.5" />
                  Verification pending
                </span>
              )}
            </div>

            <div className="space-y-1.5 flex items-start gap-3">
              <ClayLotusEmblem className="hidden sm:block w-14 h-14 shrink-0 animate-gentle-bounce" />
              <div className="space-y-1">
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[#56345f] leading-tight">
                  {greeting}, {user.displayName}
                </h1>
                <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                  Welcome to your Botanical Bloom WellHer home. Everything below
                  comes directly from your real account and saved modules.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-3 shrink-0">
            <Link
              href="/nutritech"
              className="inline-flex items-center justify-center gap-2 min-h-[46px] rounded-full bg-[#347d69] hover:bg-[#266151] px-6 py-2.5 text-sm font-semibold text-white shadow-card transition-all duration-200 hover:-translate-y-0.5"
            >
              Explore NutriTech
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/mentalwellbeing"
              className="inline-flex items-center justify-center gap-2 min-h-[46px] rounded-full bg-[#C978A5] hover:bg-[#A477BD] px-6 py-2.5 text-sm font-semibold text-white shadow-card transition-all duration-200 hover:-translate-y-0.5"
            >
              Explore Mental Wellbeing
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/complete-profile"
              className="inline-flex items-center justify-center gap-2 min-h-[46px] rounded-full border border-[#f9a8d4] bg-white/95 px-6 py-2.5 text-sm font-semibold text-[#56345f] hover:bg-[#fce7f3] transition-colors"
            >
              <Settings2 className="h-4 w-4 text-[#347d69]" />
              Edit profile
            </Link>
          </div>
        </div>
      </section>

      {/* Module Navigation Pills */}
      <nav
        aria-label="Dashboard sections"
        className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1 animate-fade-up-delay-1"
      >
        {DASHBOARD_NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            className={`inline-flex items-center min-h-[40px] px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap border transition-colors ${item.active
                ? "bg-berry text-white border-berry shadow-xs"
                : "bg-surface text-ink-muted border-line hover:text-ink hover:bg-berry-soft/70 hover:border-berry-border"
              }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Real Account & Profile Summary Cards */}
      <section
        aria-label="Account summary"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 animate-fade-up-delay-2"
      >
        {/* Profile completion */}
        <article className="rounded-3xl border border-line bg-surface p-5 sm:p-6 shadow-card card-lift space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="h-10 w-10 rounded-2xl bg-sage-soft border border-sage-border flex items-center justify-center text-sage-dark">
              <UserCheck className="h-5 w-5" />
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${user.profileCompleted
                  ? "bg-sage-soft text-sage-dark border-sage-border"
                  : "bg-peach-soft text-peach-dark border-peach-border"
                }`}
            >
              {user.profileCompleted ? "Completed" : "In progress"}
            </span>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-ink-soft">
              Account Setup
            </p>
            <p className="font-display text-2xl font-semibold text-ink mt-0.5">
              {completedCount} of {setupChecklist.length}
            </p>
          </div>
          <div className="space-y-1.5">
            <div
              className="h-2 w-full rounded-full bg-cream-soft overflow-hidden"
              role="progressbar"
              aria-valuenow={setupPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Account setup completion"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-sage to-berry transition-all duration-500"
                style={{ width: `${setupPercent}%` }}
              />
            </div>
            <p className="text-xs text-ink-muted">{setupPercent}% ready</p>
          </div>
        </article>

        {/* Email verification */}
        <article className="rounded-3xl border border-line bg-surface p-5 sm:p-6 shadow-card card-lift space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`h-10 w-10 rounded-2xl border flex items-center justify-center ${user.emailVerifiedAt
                  ? "bg-sage-soft border-sage-border text-sage-dark"
                  : "bg-peach-soft border-peach-border text-peach-dark"
                }`}
            >
              {user.emailVerifiedAt ? (
                <MailCheck className="h-5 w-5" />
              ) : (
                <MailWarning className="h-5 w-5" />
              )}
            </span>
            <span className="text-[11px] font-semibold text-ink-soft">
              Email
            </span>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-ink-soft">
              Verification
            </p>
            <p className="font-display text-xl font-semibold text-ink mt-0.5">
              {user.emailVerifiedAt ? "Verified" : "Pending"}
            </p>
          </div>
          <p className="text-xs text-ink-muted truncate" title={user.email}>
            {verifiedDate
              ? `Confirmed ${verifiedDate}`
              : user.email}
          </p>
        </article>

        {/* Timezone & Units */}
        <article className="rounded-3xl border border-line bg-surface p-5 sm:p-6 shadow-card card-lift space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="h-10 w-10 rounded-2xl bg-sky-soft border border-sky-border flex items-center justify-center text-sky">
              <Globe className="h-5 w-5" />
            </span>
            <span className="rounded-full bg-sky-soft border border-sky-border px-2.5 py-0.5 text-[11px] font-semibold text-sky capitalize">
              {user.units}
            </span>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-ink-soft">
              Time Zone
            </p>
            <p
              className="font-display text-xl font-semibold text-ink mt-0.5 truncate"
              title={user.timezone}
            >
              {user.timezone}
            </p>
          </div>
          <p className="text-xs text-ink-muted flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-sky shrink-0" />
            Used for daily tracking &amp; streaks
          </p>
        </article>

        {/* Privacy & Consent */}
        <article className="rounded-3xl border border-line bg-surface p-5 sm:p-6 shadow-card card-lift space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="h-10 w-10 rounded-2xl bg-lavender-soft border border-lavender-border flex items-center justify-center text-lavender-dark">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <Link
              href="/complete-profile"
              className="text-[11px] font-semibold text-berry-dark hover:underline"
            >
              Manage
            </Link>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-ink-soft">
              Privacy Controls
            </p>
            <p className="font-display text-xl font-semibold text-ink mt-0.5">
              Your choice
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium border ${user.healthDataConsent
                  ? "bg-sage-soft text-sage-dark border-sage-border"
                  : "bg-cream-soft text-ink-muted border-line"
                }`}
            >
              Health: {user.healthDataConsent ? "On" : "Off"}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium border ${user.aiAssistantConsent
                  ? "bg-lavender-soft text-lavender-dark border-lavender-border"
                  : "bg-cream-soft text-ink-muted border-line"
                }`}
            >
              AI: {user.aiAssistantConsent ? "On" : "Off"}
            </span>
          </div>
        </article>
      </section>

      {/* Three WellHer Module Cards */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-berry-dark">
              Your Wellness Spaces
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
              Choose a module to explore
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-ink-muted">
            One account, three cleanly separated modules
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MODULE_CARDS.map((mod, idx) => {
            const Icon = mod.icon;
            return (
              <article
                key={mod.name}
                className={`group overflow-hidden rounded-[2rem] border bg-surface ${mod.cardBorder} shadow-card card-lift flex flex-col ${idx === MODULE_CARDS.length - 1
                    ? "md:col-span-2 lg:col-span-1"
                    : ""
                  }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-berry-soft/60">
                  <Image
                    src={mod.image}
                    alt={mod.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#32123b]/30 via-transparent to-transparent"
                  />
                  <span
                    className={`absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full border backdrop-blur-md px-3 py-1 text-[11px] font-semibold shadow-xs ${mod.badgeTone}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {mod.badge}
                  </span>
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <div className="space-y-1.5 mb-4">
                    <p
                      className={`text-[11px] font-semibold uppercase tracking-[0.08em] ${mod.statusTone}`}
                    >
                      {mod.statusLabel}
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-ink">
                      {mod.name}
                    </h3>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      {mod.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-6 flex-1 content-start">
                    {mod.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${mod.tagTone}`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <Link
                    href={mod.href}
                    className={`inline-flex items-center justify-center gap-2 min-h-[44px] rounded-full border px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${mod.buttonTone}`}
                  >
                    Open {mod.name}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Activity Summary Placeholder & Account Setup Checklist */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Honest Activity Summary */}
        <div className="lg:col-span-7 rounded-[2rem] border border-line bg-surface p-6 sm:p-8 shadow-card space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-berry-dark">
                Activity Summary
              </p>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Today across WellHer
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender-soft border border-lavender-border px-3 py-1 text-xs font-medium text-lavender-dark">
              <Sparkles className="h-3.5 w-3.5" />
              Live account
            </span>
          </div>

          <div className="divide-y divide-line">
            {activityRows.map((row) => {
              const Icon = row.icon;
              return (
                <div
                  key={row.name}
                  className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <div
                    className={`h-11 w-11 rounded-2xl border flex items-center justify-center shrink-0 ${row.iconTone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-ink">
                        {row.name}
                      </h3>
                      <span className="rounded-full bg-cream-soft border border-line px-2.5 py-0.5 text-[11px] font-medium text-ink-soft">
                        {row.status}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                      {row.message}
                    </p>
                  </div>
                  <Link
                    href={row.href}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-berry-dark hover:underline whitespace-nowrap shrink-0 self-start sm:self-center"
                  >
                    {row.linkLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        {/* Account Setup Checklist */}
        <div className="lg:col-span-5 rounded-[2rem] border border-line bg-gradient-to-b from-surface to-berry-soft/35 p-6 sm:p-8 shadow-card flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-dark">
                Getting Started
              </p>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Account checklist
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted">
                Every item updates automatically from your saved profile.
              </p>
            </div>

            <ul className="space-y-3">
              {setupChecklist.map((item) => (
                <li
                  key={item.label}
                  className="flex items-start gap-3 rounded-2xl border border-line bg-surface/90 p-3.5"
                >
                  {item.done ? (
                    <CheckCircle2 className="h-5 w-5 text-sage shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="h-5 w-5 text-line-strong shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink">
                      {item.label}
                    </p>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href="/complete-profile"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-full bg-surface border border-berry-border px-5 py-2.5 text-sm font-semibold text-berry-dark hover:bg-berry hover:text-white hover:border-berry transition-colors"
          >
            Update profile &amp; privacy
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Calm Educational Disclaimer */}
      <aside className="rounded-3xl border border-line bg-surface/80 px-5 py-4 flex items-start gap-3 text-xs sm:text-sm text-ink-muted leading-relaxed">
        <Info className="h-4 w-4 text-berry shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold text-ink">Gentle reminder:</span>{" "}
          WellHer provides educational wellness tools and personalised
          organization only—it does not diagnose, treat, or replace guidance
          from a qualified healthcare professional.
        </p>
      </aside>
    </div>
  );
}
