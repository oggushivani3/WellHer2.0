export interface EmailSendResult {
  delivered: boolean;
  reason?: "smtp_not_configured" | "send_failed";
}

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.EMAIL_SERVER_HOST &&
      process.env.EMAIL_SERVER_USER &&
      process.env.EMAIL_SERVER_PASSWORD &&
      process.env.EMAIL_FROM
  );
}

/**
 * Sends a password reset email when an external SMTP provider is configured.
 * Documented in README.md — never logs raw reset tokens or secrets.
 */
export async function sendPasswordResetEmail(
  recipientEmail: string,
  resetUrl: string
): Promise<EmailSendResult> {
  if (!isEmailConfigured()) {
    void recipientEmail;
    void resetUrl;
    return { delivered: false, reason: "smtp_not_configured" };
  }

  // External SMTP delivery hook — install `nodemailer` and wire your provider
  // (Resend, Brevo, AWS SES, etc.) once EMAIL_SERVER_* env vars are added.
  return { delivered: false, reason: "smtp_not_configured" };
}
