"use client";

import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, ShieldAlert, Trash2 } from "lucide-react";
import type { UserProfile } from "@/types/user";

const COMMON_TIMEZONES = [
  "Asia/Kolkata",
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Singapore",
  "Asia/Dubai",
  "Australia/Sydney",
];

interface ProfileFormProps {
  initialProfile: UserProfile;
}

export function ProfileForm({ initialProfile }: ProfileFormProps) {
  const router = useRouter();
  const { update } = useSession();

  const [name, setName] = useState(initialProfile.name);
  const [preferredName, setPreferredName] = useState(
    initialProfile.preferredName
  );
  const [dateOfBirth, setDateOfBirth] = useState(
    initialProfile.dateOfBirth || ""
  );
  const [timezone, setTimezone] = useState(
    initialProfile.timezone || "Asia/Kolkata"
  );
  const [units, setUnits] = useState<"metric" | "imperial">(
    initialProfile.preferences.units
  );
  const [emailUpdates, setEmailUpdates] = useState(
    initialProfile.preferences.emailUpdates
  );
  const [healthDataConsent, setHealthDataConsent] = useState(
    initialProfile.consent.healthDataConsent
  );
  const [aiAssistantConsent, setAiAssistantConsent] = useState(
    initialProfile.consent.aiAssistantConsent
  );

  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSavedMessage(null);
    setSaving(true);

    try {
      const response = await fetch("/api/users/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          preferredName,
          dateOfBirth: dateOfBirth || null,
          timezone,
          preferences: { units, emailUpdates },
          consent: { healthDataConsent, aiAssistantConsent },
        }),
      });

      const result = (await response.json()) as {
        success: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        setError(result.message || "Unable to save profile.");
        setSaving(false);
        return;
      }

      // Refresh JWT session so Navbar reflects the updated display name immediately.
      await update({
        name: preferredName.trim() || name.trim(),
        profileCompleted: true,
      });

      setSavedMessage("Your profile and privacy preferences have been saved.");
      setSaving(false);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    setError(null);

    try {
      const response = await fetch("/api/users/account", { method: "DELETE" });
      const result = (await response.json()) as {
        success: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        setError(result.message || "Unable to delete account.");
        setDeleting(false);
        return;
      }

      await signOut({ callbackUrl: "/" });
    } catch {
      setError("Network error while deleting account.");
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-[2rem] border border-line bg-surface p-6 sm:p-8 shadow-card space-y-6"
      >
        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-blush-border bg-blush-soft px-4 py-3 text-sm text-blush-dark"
          >
            {error}
          </div>
        )}

        {savedMessage && (
          <div
            role="status"
            className="rounded-2xl border border-sage-border bg-sage-soft px-4 py-3 text-sm text-sage-dark flex items-center gap-2.5"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{savedMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label
              htmlFor="profile-name"
              className="block text-sm font-medium text-ink"
            >
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-2xl border border-line-strong bg-cream/60 px-4 py-3 text-base sm:text-sm text-ink focus:border-berry focus:bg-surface focus:outline-none focus:ring-2 focus:ring-sage/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="profile-preferred-name"
              className="block text-sm font-medium text-ink"
            >
              Preferred name
            </label>
            <input
              id="profile-preferred-name"
              type="text"
              value={preferredName}
              onChange={(e) => setPreferredName(e.target.value)}
              placeholder="What should we call you?"
              className="w-full rounded-2xl border border-line-strong bg-cream/60 px-4 py-3 text-sm text-ink placeholder:text-ink-soft focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-sage/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="profile-email"
              className="block text-sm font-medium text-ink"
            >
              Email address
            </label>
            <input
              id="profile-email"
              type="email"
              disabled
              value={initialProfile.email}
              className="w-full rounded-2xl border border-line bg-cream-soft/70 px-4 py-3 text-sm text-ink-muted cursor-not-allowed"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="profile-dob"
              className="block text-sm font-medium text-ink"
            >
              Date of birth
            </label>
            <input
              id="profile-dob"
              type="date"
              value={dateOfBirth}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="w-full rounded-2xl border border-line-strong bg-cream/60 px-4 py-3 text-base sm:text-sm text-ink focus:border-berry focus:bg-surface focus:outline-none focus:ring-2 focus:ring-sage/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="profile-timezone"
              className="block text-sm font-medium text-ink"
            >
              Time zone
            </label>
            <select
              id="profile-timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-2xl border border-line-strong bg-cream/60 px-4 py-3 text-base sm:text-sm text-ink focus:border-berry focus:bg-surface focus:outline-none focus:ring-2 focus:ring-sage/20"
            >
              {COMMON_TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
            <p className="text-xs text-ink-soft">
              Used for accurate daily food logs, emoji calendar, and streaks.
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="profile-units"
              className="block text-sm font-medium text-ink"
            >
              Measurement units
            </label>
            <select
              id="profile-units"
              value={units}
              onChange={(e) =>
                setUnits(e.target.value as "metric" | "imperial")
              }
              className="w-full rounded-2xl border border-line-strong bg-cream/60 px-4 py-3 text-base sm:text-sm text-ink focus:border-berry focus:bg-surface focus:outline-none focus:ring-2 focus:ring-sage/20"
            >
              <option value="metric">Metric (g, ml, kcal)</option>
              <option value="imperial">Imperial (oz, cups, kcal)</option>
            </select>
          </div>
        </div>

        {/* Privacy & Consent Settings */}
        <div className="pt-5 border-t border-line space-y-3.5">
          <h2 className="font-display text-lg font-semibold text-ink">
            Privacy &amp; consent preferences
          </h2>
          <p className="text-xs text-ink-muted leading-relaxed">
            Specific health details are only collected inside each module
            (NutriTech, FemTech, or Mental Wellbeing) with your permission.
          </p>

          <label className="flex items-start gap-3 rounded-2xl border border-line bg-cream/60 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={healthDataConsent}
              onChange={(e) => setHealthDataConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded accent-sage"
            />
            <span className="text-sm text-ink leading-snug">
              Allow WellHer modules to store wellness preferences I explicitly
              choose to share.
              <span className="block text-xs text-ink-soft mt-1">
                You can withdraw consent at any time.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-3 rounded-2xl border border-line bg-cream/60 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={aiAssistantConsent}
              onChange={(e) => setAiAssistantConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded accent-sage"
            />
            <span className="text-sm text-ink leading-snug">
              Allow optional AI-assisted meal suggestions when I use NutriTech
              AI features.
              <span className="block text-xs text-ink-soft mt-1">
                AI responses are informational estimates, never medical advice.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-3 rounded-2xl border border-line bg-cream/60 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={emailUpdates}
              onChange={(e) => setEmailUpdates(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded accent-sage"
            />
            <span className="text-sm text-ink leading-snug">
              Receive occasional wellness product updates by email (optional).
            </span>
          </label>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-sage px-7 py-3 text-sm font-semibold text-white hover:bg-sage-dark disabled:opacity-60 transition-colors cursor-pointer"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {saving ? "Saving..." : "Save profile"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="inline-flex items-center justify-center rounded-full border border-line-strong bg-surface px-7 py-3 text-sm font-medium text-ink hover:bg-cream-soft transition-colors cursor-pointer"
          >
            Continue to dashboard
          </button>
        </div>
      </form>

      {/* Account Deletion (Privacy Compliance) */}
      <div className="rounded-[2rem] border border-blush-border bg-blush-soft/40 p-6 sm:p-8 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-blush-dark shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">
              Delete account &amp; data
            </h2>
            <p className="text-sm text-ink-muted mt-1 leading-relaxed">
              Permanently remove your WellHer account and stored tokens. This
              action cannot be undone.
            </p>
          </div>
        </div>

        {!confirmDeleteOpen ? (
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-blush-border bg-surface px-5 py-2.5 text-sm font-medium text-blush-dark hover:bg-blush-soft transition-colors cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            Delete my account
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={deleting}
              onClick={handleDeleteAccount}
              className="inline-flex items-center gap-2 rounded-full bg-blush px-5 py-2.5 text-sm font-semibold text-white hover:bg-blush-dark disabled:opacity-60 transition-colors cursor-pointer"
            >
              {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
              {deleting ? "Deleting..." : "Confirm permanent deletion"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(false)}
              className="rounded-full border border-line-strong bg-surface px-5 py-2.5 text-sm font-medium text-ink hover:bg-cream-soft cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
