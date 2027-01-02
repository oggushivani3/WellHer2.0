"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { passwordSchema } from "@/lib/validations/auth";
import { WelcomeModal } from "./WelcomeModal";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateSignupFields(fields: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  termsAccepted: boolean;
}): { message: string; fieldId: string } | null {
  // 1. Name
  const trimmedName = fields.name.trim();
  if (!trimmedName) {
    return { message: "Please enter your name.", fieldId: "signup-name" };
  }
  if (trimmedName.length < 2) {
    return {
      message: "Full name must be at least 2 characters.",
      fieldId: "signup-name",
    };
  }
  if (trimmedName.length > 100) {
    return {
      message: "Full name cannot exceed 100 characters.",
      fieldId: "signup-name",
    };
  }

  // 2. Email
  const trimmedEmail = fields.email.trim().toLowerCase();
  if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
    return {
      message: "Please enter a valid email address.",
      fieldId: "signup-email",
    };
  }
  if (trimmedEmail.length > 254) {
    return {
      message: "Email address is too long.",
      fieldId: "signup-email",
    };
  }

  // 3. Password
  if (!fields.password) {
    return {
      message: "Please enter a password.",
      fieldId: "signup-password",
    };
  }
  const passwordResult = passwordSchema.safeParse(fields.password);
  if (!passwordResult.success) {
    return {
      message:
        passwordResult.error.issues[0]?.message ??
        "Please enter a stronger password.",
      fieldId: "signup-password",
    };
  }

  // 4. Confirm Password match
  if (fields.password !== fields.confirmPassword) {
    return {
      message: "Passwords do not match.",
      fieldId: "signup-confirm",
    };
  }

  // 5. Terms of Service & Privacy Policy acceptance
  if (!fields.termsAccepted) {
    return {
      message: "Please accept the Terms of Service and Privacy Policy.",
      fieldId: "signup-terms",
    };
  }

  return null;
}

export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [welcomeName, setWelcomeName] = useState("");
  const [welcomeEmail, setWelcomeEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [emailConfigured, setEmailConfigured] = useState(false);
  const [autoSignedIn, setAutoSignedIn] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const validationError = validateSignupFields({
      name,
      email,
      password,
      confirmPassword,
      termsAccepted,
    });

    if (validationError) {
      setError(validationError.message);
      document.getElementById(validationError.fieldId)?.focus();
      return;
    }

    setSubmitting(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: normalizedEmail,
          password,
          confirmPassword,
          termsAccepted,
        }),
      });

      const result = (await response.json()) as {
        success: boolean;
        message?: string;
        data?: {
          name?: string;
          email?: string;
          emailVerificationSent?: boolean;
          emailDeliveryConfigured?: boolean;
        };
      };

      if (!response.ok || !result.success) {
        setError(result.message || "Unable to create your account.");
        setSubmitting(false);
        return;
      }

      // Sign the user in automatically behind the scenes, then show the personalized welcome popup.
      const signInResult = await signIn("credentials", {
        email,
        password,
        rememberMe: "false",
        redirect: false,
      });

      setWelcomeName(result.data?.name?.trim() || name.trim());
      setWelcomeEmail(result.data?.email?.trim() || email.trim());
      setEmailSent(Boolean(result.data?.emailVerificationSent));
      setEmailConfigured(Boolean(result.data?.emailDeliveryConfigured));
      setAutoSignedIn(!signInResult?.error);
      setSubmitting(false);
      setWelcomeOpen(true);
    } catch {
      setError("Network error. Please check your connection and try again.");
      setSubmitting(false);
    }
  };

  const handleWelcomeContinue = () => {
    setWelcomeOpen(false);
    if (autoSignedIn) {
      router.push("/complete-profile");
    } else {
      router.push("/login?registered=1");
    }
    router.refresh();
  };

  const handleWelcomeHome = () => {
    setWelcomeOpen(false);
    router.replace("/dashboard");
    router.refresh();
  };

  return (
    <>
      <WelcomeModal
        open={welcomeOpen}
        userName={welcomeName}
        userEmail={welcomeEmail}
        emailVerificationSent={emailSent}
        emailDeliveryConfigured={emailConfigured}
        autoSignedIn={autoSignedIn}
        onContinue={handleWelcomeContinue}
        onSecondary={handleWelcomeHome}
      />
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
          htmlFor="signup-name"
          className="block text-sm font-medium text-ink"
        >
          Full name
        </label>
        <input
          id="signup-name"
          type="text"
          required
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Ananya Sharma"
          className="w-full rounded-2xl border border-line-strong bg-cream/60 px-4 py-3 text-base sm:text-sm text-ink placeholder:text-ink-soft focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-sage/20"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="signup-email"
          className="block text-sm font-medium text-ink"
        >
          Email address
        </label>
        <input
          id="signup-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-2xl border border-line-strong bg-cream/60 px-4 py-3 text-base sm:text-sm text-ink placeholder:text-ink-soft focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-sage/20"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="signup-password"
          className="block text-sm font-medium text-ink"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="signup-password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="8+ chars, upper, lower, number, symbol"
            className="w-full rounded-2xl border border-line-strong bg-cream/60 px-4 py-3 pr-11 text-base sm:text-sm text-ink placeholder:text-ink-soft focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-sage/20"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute inset-y-0 right-3 flex items-center text-ink-soft hover:text-ink"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
        <p className="text-xs text-ink-soft">
          Use at least 8 characters with uppercase, lowercase, a number, and a
          symbol.
        </p>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="signup-confirm"
          className="block text-sm font-medium text-ink"
        >
          Confirm password
        </label>
        <input
          id="signup-confirm"
          type={showPassword ? "text" : "password"}
          required
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your password"
          className="w-full rounded-2xl border border-line-strong bg-cream/60 px-4 py-3 text-base sm:text-sm text-ink placeholder:text-ink-soft focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-sage/20"
        />
      </div>

      <div className="flex items-start gap-2.5 text-xs text-ink-muted leading-relaxed pt-1">
        <input
          id="signup-terms"
          type="checkbox"
          checked={termsAccepted}
          onChange={(e) => setTermsAccepted(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-line-strong accent-sage cursor-pointer shrink-0"
        />
        <label htmlFor="signup-terms" className="cursor-pointer">
          I agree to the{" "}
          <Link
            href="/terms"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="font-semibold text-sage-dark underline underline-offset-2 hover:text-berry-dark"
          >
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="font-semibold text-sage-dark underline underline-offset-2 hover:text-berry-dark"
          >
            Privacy Policy
          </Link>
          . WellHer provides educational wellness tools, not medical diagnoses.
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-sage px-6 py-3.5 text-sm font-semibold text-white hover:bg-sage-dark disabled:opacity-60 transition-colors cursor-pointer"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitting ? "Creating account..." : "Create free account"}
      </button>
      </form>
    </>
  );
}
