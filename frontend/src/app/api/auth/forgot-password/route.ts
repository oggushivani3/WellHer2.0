import crypto from "crypto";
import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { isEmailConfigured, sendPasswordResetEmail } from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import PasswordResetToken from "@/models/PasswordResetToken";
import User from "@/models/User";

const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes

const GENERIC_SUCCESS_MESSAGE =
  "If an account exists for that email address, a password reset link will be sent.";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`forgot-password:${ip}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError(
        `Too many reset requests. Please try again in ${rate.retryAfterSeconds} seconds.`,
        429
      );
    }

    const rawBody = await request.json().catch(() => null);
    const parsed = forgotPasswordSchema.safeParse(rawBody);
    if (!parsed.success) {
      return jsonError("Please enter a valid email address.", 400);
    }

    const { email } = parsed.data;

    await connectToDatabase();

    const user = await User.findOne({ email }).select("_id email").lean();
    if (user) {
      // Invalidate any prior unused reset tokens for this user.
      await PasswordResetToken.deleteMany({
        userId: user._id,
        usedAt: null,
      });

      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");

      await PasswordResetToken.create({
        userId: user._id,
        tokenHash,
        expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
        usedAt: null,
      });

      const appUrl =
        process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
        process.env.AUTH_URL?.replace(/\/$/, "") ||
        "http://localhost:3000";
      const resetUrl = `${appUrl}/reset-password?token=${rawToken}`;

      // Never return or log the raw token. Deliver only through configured SMTP.
      await sendPasswordResetEmail(user.email, resetUrl);
    }

    return jsonSuccess(
      { emailDeliveryConfigured: isEmailConfigured() },
      GENERIC_SUCCESS_MESSAGE,
      200
    );
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[auth/forgot-password] Request failed: ${name}`);
    return jsonError(
      "Unable to process password reset right now. Please try again.",
      500
    );
  }
}
