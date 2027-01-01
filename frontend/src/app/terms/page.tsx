import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText, ShieldAlert } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service governing your use of the WellHer women's health and wellness platform.",
};

const SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    body: [
      "By creating an account or using WellHer (including NutriTech, NutriHer, FemTech, and Mental Wellbeing features), you agree to these Terms of Service and our Privacy Policy.",
      "If you do not agree with these terms, please discontinue use of the platform.",
    ],
  },
  {
    title: "2. Educational Wellness Purpose (Not Medical Advice)",
    body: [
      "WellHer provides educational nutrition guidance, meal planning templates, cycle awareness resources, and emotional wellbeing reflections for personal organization only.",
      "WellHer does not provide medical diagnoses, clinical treatment, prescriptions, or emergency care. Always consult a qualified doctor, registered dietitian, OB-GYN, midwife, or mental health professional before making medical decisions—especially during pregnancy, breastfeeding, postpartum recovery, or when managing a health condition.",
    ],
  },
  {
    title: "3. Eligibility & Accounts",
    body: [
      "You are responsible for providing accurate account details, keeping your password confidential, and all activity that occurs under your account.",
      "For minors (especially children under 13), WellHer recommends parental or guardian supervision for account creation, nutrition tracking, and health discussions with a pediatrician.",
    ],
  },
  {
    title: "4. Nutrition Estimates & AI-Assisted Features",
    body: [
      "Starter catalog values, meal planner portions, and AI-assisted suggestions (such as the AI Food Scanner powered by Groq Vision when enabled) are approximate educational estimates—not laboratory-verified measurements.",
      "You must always review and confirm AI-estimated foods before saving them to your Food Diary. Check packaged food labels directly for exact calories, nutrients, and allergen warnings.",
    ],
  },
  {
    title: "5. Acceptable Use",
    body: [
      "You agree not to misuse WellHer, attempt unauthorized access to another user's account or APIs, upload harmful or unlawful content, reverse-engineer private services, or overwhelm platform rate limits.",
      "Uploaded meal photographs in the AI Food Scanner are processed in memory only and must be images you have permission to upload.",
    ],
  },
  {
    title: "6. Data Ownership & Account Deletion",
    body: [
      "Your personal logs (meals, hydration, plans, cycles, symptoms, journals, check-ins, and sleep entries) belong to you. You can export supported nutrition summaries as CSV from your Weekly Report.",
      "You may permanently delete your account and all associated user-owned records at any time from Profile & Privacy (/complete-profile). Account deletion is irreversible.",
    ],
  },
  {
    title: "7. Service Availability & Changes",
    body: [
      "We strive to keep WellHer reliable and accurate, though the platform is provided on an 'as is' and 'as available' basis without warranties of uninterrupted availability.",
      "We may update these Terms from time to time as WellHer evolves. The effective date at the top of this page reflects the most recent revision.",
    ],
  },
  {
    title: "8. Privacy & Contact",
    body: [
      "Please review our Privacy Policy (/privacy) to understand how WellHer collects, protects, and deletes your information. For questions regarding these Terms, reach out to the WellHer project team via the repository or feedback form.",
    ],
  },
];

export default function TermsOfServicePage() {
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

        <section className="rounded-[2rem] border border-sage-border bg-gradient-to-br from-sage-soft/75 via-surface to-berry-soft/45 p-7 sm:p-9 shadow-soft space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-sage-border px-3.5 py-1 text-xs font-semibold text-sage-dark">
            <FileText className="h-3.5 w-3.5" />
            Legal · Effective January 2027
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
            Terms of Service
          </h1>
          <p className="text-sm sm:text-base text-ink-muted max-w-2xl leading-relaxed">
            Clear, honest terms explaining how WellHer works, what our wellness
            tools cover, and your rights and responsibilities as a member.
          </p>
        </section>
      </div>

      <aside className="rounded-3xl border border-peach-border bg-peach-soft/55 p-5 flex items-start gap-3 text-xs sm:text-sm text-ink leading-relaxed">
        <ShieldAlert className="h-5 w-5 text-peach-dark shrink-0 mt-0.5" />
        <p>
          <strong>Important reminder:</strong> WellHer is an educational
          wellness platform and does not replace professional medical advice,
          diagnosis, or emergency care.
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
          href="/privacy"
          className="font-semibold text-berry-dark hover:underline"
        >
          Read our Privacy Policy →
        </Link>
        <Link
          href="/signup"
          className="inline-flex items-center justify-center rounded-full bg-sage px-5 py-2.5 text-sm font-semibold text-white hover:bg-sage-dark transition-colors"
        >
          Return to Sign up
        </Link>
      </div>
    </div>
  );
}
