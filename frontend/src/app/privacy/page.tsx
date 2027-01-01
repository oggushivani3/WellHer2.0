import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How WellHer collects, stores, protects, and lets you delete your personal and wellness data.",
};

const SECTIONS = [
  {
    title: "1. Information We Collect",
    body: [
      "Account details: your name, preferred name, email address, securely hashed password (never plaintext), optional date of birth, timezone, and unit preferences.",
      "Wellness data you choose to log: food diary entries, custom foods, water intake, meal plans, life-stage preferences, cycle/symptom logs (FemTech), and mood check-ins, journals, sleep, and stress entries (Mental Wellbeing).",
    ],
  },
  {
    title: "2. How We Use Your Information",
    body: [
      "We use your data strictly to power your personal WellHer experience—such as displaying daily nutrition summaries, life-stage guidance, meal planning, cycle insights, emotional wellbeing trends, and account security.",
      "We never sell, rent, or trade your personal or health data to advertisers or third-party data brokers.",
    ],
  },
  {
    title: "3. Security & Access Control",
    body: [
      "Passwords are hashed using bcrypt before storage. Sessions are managed via signed, encrypted Auth.js HttpOnly cookies with configurable expiry.",
      "All private API routes require authentication (returning HTTP 401 when signed out) and strictly scope database queries to the signed-in user's ID.",
    ],
  },
  {
    title: "4. Consent Controls",
    body: [
      "Inside Profile & Privacy (/complete-profile), you control optional permissions including Health Data Consent and AI Assistant Consent.",
      "Photo analysis and AI-assisted features require your explicit AI Assistant Consent before processing any meal photo or prompt.",
    ],
  },
  {
    title: "5. Meal Photos & Third-Party Services",
    body: [
      "Database & hosting: WellHer runs on Vercel and stores application records securely in MongoDB Atlas.",
      "AI features (optional): when you consent and run the AI Food Scanner, meal images are processed in memory only—never saved publicly to disk or exposed in public URLs—and sent server-side to Groq API solely to return estimated nutrition values.",
      "Email delivery (optional): when SMTP is configured, your email address is used solely to deliver single-use verification and password-reset links (stored as SHA-256 hashes, never plaintext tokens).",
    ],
  },
  {
    title: "6. Preview Mode",
    body: [
      "Signed-out visitors may preview certain empty layouts without logging in. Preview mode displays zero personal records and never exposes real user data from the database.",
    ],
  },
  {
    title: "7. Your Rights — Export & Full Cascade Deletion",
    body: [
      "You can view or update your profile and privacy toggles anytime inside Profile & Privacy (/complete-profile), and export supported weekly nutrition data as CSV from your Weekly Report.",
      "When you click 'Delete my account' inside Profile & Privacy, WellHer permanently deletes your account along with your associated auth tokens, feedback, NutriTech/NutriHer logs (preserving shared starter catalog foods), FemTech records, and Mental Wellbeing records.",
    ],
  },
  {
    title: "8. Policy Updates & Contact",
    body: [
      "We may update this Privacy Policy as new WellHer features roll out. Significant updates will be reflected by the effective date at the top of this page.",
      "If you have questions about your privacy or data removal, reach out to the WellHer project team through the platform feedback form or repository.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="space-y-4">
        <Link
          href="/signup"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-sage-dark hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Sign up
        </Link>

        <section className="rounded-[2rem] border border-berry-border bg-gradient-to-br from-berry-soft/75 via-surface to-lavender-soft/55 p-7 sm:p-9 shadow-soft space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-berry-border px-3.5 py-1 text-xs font-semibold text-berry-dark">
            <Lock className="h-3.5 w-3.5" />
            Privacy · Effective January 2027
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
            Privacy Policy
          </h1>
          <p className="text-sm sm:text-base text-ink-muted max-w-2xl leading-relaxed">
            Your health and wellness reflections are deeply personal. Here is
            exactly what WellHer stores, how we protect it, and how you stay in
            full control.
          </p>
        </section>
      </div>

      <aside className="rounded-3xl border border-sage-border bg-sage-soft/55 p-5 flex items-start gap-3 text-xs sm:text-sm text-ink leading-relaxed">
        <ShieldCheck className="h-5 w-5 text-sage-dark shrink-0 mt-0.5" />
        <p>
          <strong>Private by design:</strong> We never sell your personal or
          health data, all private APIs require sign-in, and you can delete your
          entire account and all associated wellness records anytime.
        </p>
      </aside>

      <div className="space-y-5">
        {SECTIONS.map((section) => (
          <section
            key={section.title}
            className="rounded-3xl border border-line bg-surface p-6 sm:p-7 shadow-card space-y-2.5"
          >
            <h2 className="font-display text-xl font-semibold text-ink">
              {section.title}
            </h2>
            {section.body.map((paragraph) => (
              <p
                key={paragraph}
                className="text-sm text-ink-muted leading-relaxed"
              >
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-sm">
        <Link
          href="/terms"
          className="font-semibold text-sage-dark hover:underline"
        >
          Read our Terms of Service →
        </Link>
        <Link
          href="/signup"
          className="inline-flex items-center justify-center rounded-full bg-berry px-5 py-2.5 text-sm font-semibold text-white hover:bg-berry-dark transition-colors"
        >
          Return to Sign up
        </Link>
      </div>
    </div>
  );
}
