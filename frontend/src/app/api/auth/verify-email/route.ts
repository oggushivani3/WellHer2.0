import crypto from "crypto";
import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import EmailVerificationToken from "@/models/EmailVerificationToken";
import User from "@/models/User";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`verify-email:${ip}`, 15, 15 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError(
        `Too many verification attempts. Please try again in ${rate.retryAfterSeconds} seconds.`,
        429
      );
    }

    const rawBody = (await request.json().catch(() => null)) as {
      token?: unknown;
    } | null;
    const token =
      typeof rawBody?.token === "string" ? rawBody.token.trim() : "";

    if (token.length < 16) {
      return jsonError("Invalid or missing verification link token.", 400);
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    await connectToDatabase();

    // Atomic single-use check: must exist, be unused, and not be expired.
    const record = await EmailVerificationToken.findOneAndUpdate(
      {
        tokenHash,
        usedAt: null,
        expiresAt: { $gt: new Date() },
      },
      { $set: { usedAt: new Date() } },
      { new: true }
    );

    if (!record) {
      return jsonError(
        "This confirmation link is invalid or has expired.",
        400
      );
    }

    const user = await User.findByIdAndUpdate(
      record.userId,
      { $set: { emailVerifiedAt: new Date() } },
      { new: true }
    )
      .select("name email emailVerifiedAt")
      .lean();

    if (!user) {
      return jsonError("Account no longer exists.", 404);
    }

    // Remove any other unused verification tokens for this user.
    await EmailVerificationToken.deleteMany({
      userId: record.userId,
      usedAt: null,
    });

    return jsonSuccess(
      {
        verified: true,
        name: user.name,
        email: user.email,
      },
      "Your email address has been confirmed!"
    );
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[auth/verify-email] Verification failed: ${name}`);
    return jsonError("Unable to verify email right now. Please try again.", 500);
  }
}
