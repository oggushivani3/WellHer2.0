import crypto from "crypto";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import {
  isEmailConfigured,
  sendWelcomeConfirmationEmail,
} from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { signupSchema } from "@/lib/validations/auth";
import EmailVerificationToken from "@/models/EmailVerificationToken";
import User from "@/models/User";

const BCRYPT_SALT_ROUNDS = 12;
const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`signup:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError(
        `Too many signup attempts. Please try again in ${rate.retryAfterSeconds} seconds.`,
        429
      );
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody) {
      return jsonError("Invalid JSON request body", 400);
    }

    const parsed = signupSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Invalid input";
      return jsonError(firstIssue, 400);
    }

    const { name, email, password } = parsed.data;

    await connectToDatabase();

    const existingUser = await User.findOne({ email }).select("_id").lean();
    if (existingUser) {
      return jsonError("An account with this email already exists.", 409);
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
    const now = new Date();

    const created = await User.create({
      name,
      email,
      passwordHash,
      emailVerifiedAt: null,
      consent: {
        termsAccepted: true,
        termsAcceptedAt: now,
        privacyAccepted: true,
        privacyAcceptedAt: now,
        healthDataConsent: false,
        aiAssistantConsent: false,
      },
      profileCompleted: false,
    });

    // Generate single-use verification token hash & send confirmation email.
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    await EmailVerificationToken.create({
      userId: created._id,
      tokenHash,
      expiresAt: new Date(Date.now() + VERIFY_TOKEN_TTL_MS),
      usedAt: null,
    });

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
      process.env.AUTH_URL?.replace(/\/$/, "") ||
      "http://localhost:3000";
    const verifyUrl = `${appUrl}/verify-email?token=${rawToken}`;

    const emailResult = await sendWelcomeConfirmationEmail(
      created.email,
      created.name,
      verifyUrl
    );

    return jsonSuccess(
      {
        id: created._id.toString(),
        name: created.name,
        email: created.email,
        profileCompleted: created.profileCompleted,
        emailVerificationSent: emailResult.delivered,
        emailDeliveryConfigured: isEmailConfigured(),
      },
      emailResult.delivered
        ? "Account created! A confirmation email has been sent to your inbox."
        : "Account created successfully",
      201
    );
  } catch (error: unknown) {
    // Handle race-condition duplicate key error from MongoDB unique index.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      return jsonError("An account with this email already exists.", 409);
    }

    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[auth/signup] Signup error: ${name}`);
    return jsonError(
      "Unable to create account right now. Please try again.",
      500
    );
  }
}
