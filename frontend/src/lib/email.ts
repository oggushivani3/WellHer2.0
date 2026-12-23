import nodemailer from "nodemailer";

export interface EmailSendResult {
  delivered: boolean;
  reason?: "smtp_not_configured" | "send_failed";
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.EMAIL_SERVER_HOST?.trim() &&
      process.env.EMAIL_SERVER_USER?.trim() &&
      process.env.EMAIL_SERVER_PASSWORD?.trim() &&
      process.env.EMAIL_FROM?.trim()
  );
}

function createTransporter() {
  const port = Number(process.env.EMAIL_SERVER_PORT || 587);
  return nodemailer.createTransport({
    host: process.env.EMAIL_SERVER_HOST?.trim(),
    port,
    secure: port === 465,
    auth: {
      user: process.env.EMAIL_SERVER_USER?.trim(),
      pass: process.env.EMAIL_SERVER_PASSWORD?.trim(),
    },
  });
}

function wrapWellHerEmail(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#fdf5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#32123b;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #f0dde8;border-radius:24px;overflow:hidden;">
      <tr>
        <td style="padding:28px 32px;background:linear-gradient(135deg,#fcebf4 0%,#f2ecfb 100%);border-bottom:1px solid #f0dde8;text-align:center;">
          <p style="margin:0;font-size:24px;font-weight:700;color:#32123b;">Well<span style="color:#c45c92;">Her</span></p>
          <p style="margin:4px 0 0;font-size:12px;color:#6c526e;letter-spacing:0.06em;">Healthy You, Happier You ♡</p>
        </td>
      </tr>
      <tr>
        <td style="padding:32px;">
          <h1 style="margin:0 0 14px;font-size:22px;font-weight:700;color:#32123b;">${title}</h1>
          ${bodyHtml}
        </td>
      </tr>
      <tr>
        <td style="padding:18px 32px;background:#fcf3f8;border-top:1px solid #f0dde8;text-align:center;font-size:11px;color:#977e98;">
          WellHer provides educational wellness tools, not medical advice.<br/>
          If you didn't request this email, you can safely ignore it.
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/**
 * Sends a personalized Welcome & Email Confirmation email to a newly registered user.
 * Never logs raw tokens, SMTP passwords, or sensitive credentials.
 */
export async function sendWelcomeConfirmationEmail(
  recipientEmail: string,
  userName: string,
  verifyUrl: string
): Promise<EmailSendResult> {
  if (!isEmailConfigured()) {
    return { delivered: false, reason: "smtp_not_configured" };
  }

  const firstName = userName.trim().split(/\s+/)[0] || "Friend";
  const safeName = escapeHtml(firstName);
  const safeUrl = escapeHtml(verifyUrl);

  const html = wrapWellHerEmail(
    `Welcome to WellHer, ${safeName}! ♡`,
    `
      <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#6c526e;">
        Thank you for joining WellHer! Your private account for NutriTech, FemTech, and Mental Wellbeing is ready.
      </p>
      <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#6c526e;">
        Please confirm your email address by clicking the button below. This link expires in 24 hours.
      </p>
      <p style="margin:0 0 24px;text-align:center;">
        <a href="${safeUrl}" style="display:inline-block;padding:13px 28px;background:#c45c92;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;border-radius:999px;">
          Confirm my email
        </a>
      </p>
      <p style="margin:0;font-size:12px;line-height:1.5;color:#977e98;word-break:break-all;">
        Or copy this link into your browser:<br/>${safeUrl}
      </p>
    `
  );

  const text = [
    `Welcome to WellHer, ${firstName}!`,
    "",
    "Thank you for creating your WellHer account.",
    "Please confirm your email address using this link (expires in 24 hours):",
    verifyUrl,
    "",
    "If you didn't sign up for WellHer, you can safely ignore this email.",
  ].join("\n");

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.EMAIL_FROM?.trim(),
      to: recipientEmail,
      subject: `Welcome to WellHer, ${firstName}! Please confirm your email`,
      text,
      html,
    });
    return { delivered: true };
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[email] Welcome confirmation send failed: ${name}`);
    return { delivered: false, reason: "send_failed" };
  }
}

/**
 * Sends a single-use password reset email when SMTP is configured.
 * Never logs raw reset tokens or SMTP secrets.
 */
export async function sendPasswordResetEmail(
  recipientEmail: string,
  resetUrl: string
): Promise<EmailSendResult> {
  if (!isEmailConfigured()) {
    return { delivered: false, reason: "smtp_not_configured" };
  }

  const safeUrl = escapeHtml(resetUrl);

  const html = wrapWellHerEmail(
    "Reset your WellHer password",
    `
      <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#6c526e;">
        We received a request to reset the password for your WellHer account.
      </p>
      <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#6c526e;">
        Click below to choose a new password. This single-use link expires in 30 minutes.
      </p>
      <p style="margin:0 0 24px;text-align:center;">
        <a href="${safeUrl}" style="display:inline-block;padding:13px 28px;background:#c45c92;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;border-radius:999px;">
          Reset password
        </a>
      </p>
      <p style="margin:0;font-size:12px;line-height:1.5;color:#977e98;word-break:break-all;">
        Or copy this link into your browser:<br/>${safeUrl}
      </p>
    `
  );

  const text = [
    "Reset your WellHer password",
    "",
    "Click this single-use link to set a new password (expires in 30 minutes):",
    resetUrl,
    "",
    "If you didn't request this, you can safely ignore this email.",
  ].join("\n");

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.EMAIL_FROM?.trim(),
      to: recipientEmail,
      subject: "Reset your WellHer password",
      text,
      html,
    });
    return { delivered: true };
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[email] Password reset send failed: ${name}`);
    return { delivered: false, reason: "send_failed" };
  }
}
