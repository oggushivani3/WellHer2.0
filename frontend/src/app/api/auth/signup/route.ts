import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { signupSchema } from "@/lib/validations/auth";
import User from "@/models/User";

const BCRYPT_SALT_ROUNDS = 12;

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

    return jsonSuccess(
      {
        id: created._id.toString(),
        name: created.name,
        email: created.email,
        profileCompleted: created.profileCompleted,
      },
      "Account created successfully",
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
    return jsonError("Unable to create account right now. Please try again.", 500);
  }
}
