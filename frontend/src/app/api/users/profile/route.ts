import { requireAuthSession } from "@/lib/auth-session";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { connectToDatabase } from "@/lib/mongodb";
import { profileUpdateSchema } from "@/lib/validations/auth";
import User, { type IUser } from "@/models/User";
import type { UserProfile } from "@/types/user";

function serializeUserProfile(
  doc: IUser & { _id: { toString(): string } }
): UserProfile {
  return {
    id: doc._id.toString(),
    name: doc.name,
    preferredName: doc.preferredName ?? "",
    email: doc.email,
    dateOfBirth: doc.dateOfBirth
      ? new Date(doc.dateOfBirth).toISOString().slice(0, 10)
      : null,
    timezone: doc.timezone ?? "UTC",
    preferences: {
      units: doc.preferences?.units ?? "metric",
      emailUpdates: Boolean(doc.preferences?.emailUpdates),
    },
    consent: {
      termsAccepted: Boolean(doc.consent?.termsAccepted),
      termsAcceptedAt: doc.consent?.termsAcceptedAt
        ? new Date(doc.consent.termsAcceptedAt).toISOString()
        : null,
      privacyAccepted: Boolean(doc.consent?.privacyAccepted),
      privacyAcceptedAt: doc.consent?.privacyAcceptedAt
        ? new Date(doc.consent.privacyAcceptedAt).toISOString()
        : null,
      healthDataConsent: Boolean(doc.consent?.healthDataConsent),
      aiAssistantConsent: Boolean(doc.consent?.aiAssistantConsent),
    },
    profileCompleted: Boolean(doc.profileCompleted),
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

export async function GET() {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  try {
    await connectToDatabase();

    const user = await User.findById(authResult.userId).lean();
    if (!user) {
      return jsonError("User profile not found.", 404);
    }

    return jsonSuccess(
      serializeUserProfile(user),
      "Profile loaded successfully"
    );
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[users/profile] GET failed: ${name}`);
    return jsonError("Unable to load profile.", 500);
  }
}

export async function PUT(request: Request) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = profileUpdateSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Invalid input";
      return jsonError(firstIssue, 400);
    }

    const { name, preferredName, dateOfBirth, timezone, preferences, consent } =
      parsed.data;

    await connectToDatabase();

    const updated = await User.findByIdAndUpdate(
      authResult.userId,
      {
        $set: {
          name,
          preferredName,
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
          timezone,
          "preferences.units": preferences.units,
          "preferences.emailUpdates": preferences.emailUpdates,
          "consent.healthDataConsent": consent.healthDataConsent,
          "consent.aiAssistantConsent": consent.aiAssistantConsent,
          profileCompleted: true,
        },
      },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return jsonError("User profile not found.", 404);
    }

    return jsonSuccess(
      serializeUserProfile(updated),
      "Profile updated successfully"
    );
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[users/profile] PUT failed: ${name}`);
    return jsonError("Unable to update profile.", 500);
  }
}
