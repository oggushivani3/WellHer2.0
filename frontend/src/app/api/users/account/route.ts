import { requireAuthSession } from "@/lib/auth-session";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { connectToDatabase } from "@/lib/mongodb";
import EmailVerificationToken from "@/models/EmailVerificationToken";
import PasswordResetToken from "@/models/PasswordResetToken";
import User from "@/models/User";

/**
 * DELETE /api/users/account
 * Privacy & data deletion endpoint for the authenticated user.
 * Future phases (NutriTech, FemTech, Mental Wellbeing) will register cleanup
 * hooks here so deleting an account removes all user-owned records.
 */
export async function DELETE() {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  try {
    await connectToDatabase();

    await EmailVerificationToken.deleteMany({ userId: authResult.userId });
    await PasswordResetToken.deleteMany({ userId: authResult.userId });
    const deleted = await User.findByIdAndDelete(authResult.userId);

    if (!deleted) {
      return jsonError("Account not found.", 404);
    }

    return jsonSuccess(
      { deleted: true },
      "Your WellHer account has been deleted."
    );
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[users/account] DELETE failed: ${name}`);
    return jsonError("Unable to delete account right now.", 500);
  }
}
