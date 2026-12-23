"use client";

import { useEffect } from "react";
import { ArrowRight, Heart, MailCheck, MailWarning, Sparkles, X } from "lucide-react";

interface WelcomeModalProps {
  open: boolean;
  userName: string;
  userEmail?: string;
  emailVerificationSent?: boolean;
  emailDeliveryConfigured?: boolean;
  autoSignedIn: boolean;
  onContinue: () => void;
  onSecondary?: () => void;
}

export function WelcomeModal({
  open,
  userName,
  userEmail,
  emailVerificationSent = false,
  emailDeliveryConfigured = false,
  autoSignedIn,
  onContinue,
  onSecondary,
}: WelcomeModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onContinue();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onContinue]);

  if (!open) return null;

  const trimmed = userName.trim();
  const displayName = trimmed.split(/\s+/)[0] || trimmed || "Friend";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#32123b]/35 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-berry-border bg-surface p-6 sm:p-9 text-center shadow-hover animate-pop-in">
        {/* Soft pastel ambient washes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -left-10 h-36 w-36 rounded-full bg-berry-soft blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -right-10 h-40 w-40 rounded-full bg-lavender-soft blur-2xl"
        />

        {/* Subtle close button */}
        <button
          type="button"
          onClick={onContinue}
          aria-label="Close welcome message"
          className="absolute top-4 right-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface/90 text-ink-muted hover:bg-berry-soft hover:text-ink transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative z-10 space-y-5">
          {/* Animated emblem */}
          <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-berry-soft via-surface to-lavender-soft border border-berry-border shadow-soft animate-float-slow">
            <Heart className="h-7 w-7 text-berry fill-berry" />
            <Sparkles className="h-4 w-4 text-lavender-dark absolute -top-1.5 -right-1.5 animate-pulse" />
          </div>

          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft border border-sage-border px-3.5 py-1 text-[11px] font-semibold text-sage-dark">
              <Sparkles className="h-3 w-3" />
              Account Created Successfully
            </p>
            <h2
              id="welcome-modal-title"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink leading-snug"
            >
              Welcome to WellHer,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-berry to-lavender-dark">
                {displayName}
              </span>
              ! ♡
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              {autoSignedIn
                ? "We're so happy you're here! Your private account is ready — let's personalize your profile so WellHer feels made just for you."
                : "We're so happy you're here! Your private account has been created. Log in now to personalize your wellness journey."}
            </p>
          </div>

          {/* Honest confirmation email delivery status */}
          {emailVerificationSent ? (
            <div className="rounded-2xl border border-sage-border bg-sage-soft/80 px-4 py-3 text-xs text-sage-dark flex items-start gap-2.5 text-left leading-relaxed">
              <MailCheck className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                We sent a confirmation email to{" "}
                <strong className="font-semibold break-all">
                  {userEmail || "your email"}
                </strong>
                . Please check your inbox (or spam folder).
              </span>
            </div>
          ) : (
            <div className="rounded-2xl border border-peach-border bg-peach-soft/80 px-4 py-3 text-xs text-peach-dark flex items-start gap-2.5 text-left leading-relaxed">
              <MailWarning className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                {emailDeliveryConfigured
                  ? "We couldn't deliver the confirmation email right now. You can still continue setting up your profile."
                  : "Email delivery (SMTP) isn't configured on this server yet, so no confirmation email was sent. Add EMAIL_SERVER_* settings in frontend/.env.local to enable real emails."}
              </span>
            </div>
          )}

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              onClick={onContinue}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] rounded-full bg-gradient-to-r from-berry to-berry-dark px-6 py-3 text-sm font-semibold text-white shadow-soft transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              {autoSignedIn ? "Complete my profile" : "Log in to WellHer"}
              <ArrowRight className="h-4 w-4" />
            </button>

            {autoSignedIn && onSecondary && (
              <button
                type="button"
                onClick={onSecondary}
                className="w-full min-h-[44px] rounded-full border border-line-strong bg-surface px-6 py-2.5 text-sm font-medium text-ink-muted hover:bg-berry-soft/60 hover:text-ink transition-colors cursor-pointer"
              >
                Go to Home for now
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
