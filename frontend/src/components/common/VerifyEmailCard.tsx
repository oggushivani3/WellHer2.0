"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

type VerifyState = "loading" | "success" | "error";

export function VerifyEmailCard() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [state, setState] = useState<VerifyState>(
    token ? "loading" : "error"
  );
  const [message, setMessage] = useState(
    token ? "Confirming your email address..." : "Confirmation token is missing."
  );
  const [confirmedName, setConfirmedName] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const body = (await res.json()) as {
          success: boolean;
          message?: string;
          data?: { name?: string };
        };
        if (cancelled) return;
        if (res.ok && body.success) {
          setState("success");
          setConfirmedName(body.data?.name?.trim().split(/\s+/)[0] || null);
          setMessage(body.message || "Your email address has been confirmed!");
        } else {
          setState("error");
          setMessage(
            body.message || "This confirmation link is invalid or has expired."
          );
        }
      })
      .catch(() => {
        if (cancelled) return;
        setState("error");
        setMessage("Network error. Please try opening the link again.");
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div className="space-y-5 text-center">
      {state === "loading" && (
        <div className="flex flex-col items-center gap-3 py-4">
          <Loader2 className="h-8 w-8 text-berry animate-spin" />
          <p className="text-sm text-ink-muted">{message}</p>
        </div>
      )}

      {state === "success" && (
        <>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-soft border border-sage-border text-sage-dark">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-semibold text-ink">
              {confirmedName
                ? `Email confirmed, ${confirmedName}! ♡`
                : "Email confirmed! ♡"}
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">{message}</p>
          </div>
          <Link
            href="/login"
            className="inline-flex w-full items-center justify-center min-h-[46px] rounded-full bg-gradient-to-r from-berry to-berry-dark px-6 py-3 text-sm font-semibold text-white shadow-soft transition-transform hover:-translate-y-0.5"
          >
            Continue to WellHer
          </Link>
        </>
      )}

      {state === "error" && (
        <>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blush-soft border border-blush-border text-blush-dark">
            <XCircle className="h-7 w-7" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Link couldn&apos;t be verified
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">{message}</p>
          </div>
          <Link
            href="/login"
            className="inline-flex w-full items-center justify-center min-h-[46px] rounded-full border border-line-strong bg-surface px-6 py-3 text-sm font-semibold text-ink hover:bg-berry-soft transition-colors"
          >
            Go to Log in
          </Link>
        </>
      )}
    </div>
  );
}
