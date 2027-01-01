"use client";

import { useState, type FormEvent } from "react";
import { Loader2, MailCheck } from "lucide-react";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [emailConfigured, setEmailConfigured] = useState<boolean>(true);
  const [emailDeliverySent, setEmailDeliverySent] = useState<boolean>(true);
  const [emailDeliveryAttempted, setEmailDeliveryAttempted] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const result = (await response.json()) as {
        success: boolean;
        message?: string;
        data?: {
          emailDeliveryConfigured?: boolean;
          emailDeliverySent?: boolean;
          emailDeliveryAttempted?: boolean;
        };
      };

      if (!response.ok || !result.success) {
        setError(result.message || "Unable to send reset link.");
        setSubmitting(false);
        return;
      }

      setSubmittedMessage(
        result.message ||
          "If an account exists for that email address, a password reset link will be sent."
      );
      setEmailConfigured(Boolean(result.data?.emailDeliveryConfigured));
      setEmailDeliverySent(Boolean(result.data?.emailDeliverySent));
      setEmailDeliveryAttempted(Boolean(result.data?.emailDeliveryAttempted));
      setSubmitting(false);
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  if (submittedMessage) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-sage-border bg-sage-soft px-4 py-4 text-sm text-sage-dark flex items-start gap-3">
          <MailCheck className="h-5 w-5 shrink-0 mt-0.5" />
          <p>{submittedMessage}</p>
        </div>
        {!emailConfigured && (
          <p className="rounded-2xl border border-peach-border bg-peach-soft px-4 py-3 text-xs text-peach-dark leading-relaxed">
            Your reset request was received. Password reset email delivery is
            temporarily unavailable—please try again later or contact support.
          </p>
        )}
        {emailConfigured &&
          emailDeliveryAttempted &&
          !emailDeliverySent && (
          <p className="rounded-2xl border border-peach-border bg-peach-soft px-4 py-3 text-xs text-peach-dark leading-relaxed">
            The reset request was saved, but the email could not be delivered.
            Check the server email configuration and Gmail OAuth credentials,
            then request a new link.
          </p>
          )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-blush-border bg-blush-soft px-4 py-3 text-sm text-blush-dark"
        >
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="forgot-email"
          className="block text-sm font-medium text-ink"
        >
          Email address
        </label>
        <input
          id="forgot-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-2xl border border-line-strong bg-cream/60 px-4 py-3 text-base sm:text-sm text-ink placeholder:text-ink-soft focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-sage/20"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-sage px-6 py-3.5 text-sm font-semibold text-white hover:bg-sage-dark disabled:opacity-60 transition-colors cursor-pointer"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitting ? "Sending request..." : "Send reset link"}
      </button>
    </form>
  );
}
