import crypto from "crypto";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { resetPasswordSchema } from "@/lib/validations/auth";
import PasswordResetToken from "@/models/PasswordResetToken";
import User from "@/models/User";

const BCRYPT_SALT_ROUNDS = 12;

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`reset-password:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError(
        `Too many attempts. Please try again in ${rate.retryAfterSeconds} seconds.`,
        429
      );
    }

    const rawBody = await request.json().catch(() => null);
    const parsed = resetPasswordSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Invalid input";
      return jsonError(firstIssue, 400);
    }

    const { token, password } = parsed.data;
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    await connectToDatabase();

    // Atomic single-use lookup: must exist, be unused, and not be expired.
    const resetRecord = await PasswordResetToken.findOneAndUpdate(
      {
        tokenHash,
        usedAt: null,
        expiresAt: { $gt: new Date() },
      },
      { $set: { usedAt: new Date() } },
      { new: true }
    );

    if (!resetRecord) {
      return jsonError(
        "This password reset link is invalid or has expired. Please request a new one.",
        400
      );
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    const updatedUser = await User.findByIdAndUpdate(resetRecord.userId, {
      $set: { passwordHash },
    });

    if (!updatedUser) {
      return jsonError("Account no longer exists.", 404);
    }

    // Remove any other unused tokens for this user.
    await PasswordResetToken.deleteMany({
      userId: resetRecord.userId,
      usedAt: null,
    });

    return jsonSuccess(
      { reset: true },
      "Your password has been updated. You can now log in.",
      200
    );
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[auth/reset-password] Reset failed: ${name}`);
    return jsonError(
      "Unable to reset password right now. Please try again.",
      500
    );
  }
}
