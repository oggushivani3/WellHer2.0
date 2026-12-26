import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { nutritionProfileUpdateSchema } from "@/lib/validations/nutritech";
import NutritionProfile from "@/models/NutritionProfile";
import { getOrCreateNutritionProfile, toObjectId } from "@/lib/nutritech/summary";

export async function GET() {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    await connectToDatabase();
    const profile = await getOrCreateNutritionProfile(authCheck.userId);
    return jsonSuccess({ profile }, "Nutrition profile loaded");
  } catch (error) {
    console.error("GET /api/nutritech/profile error:", error);
    return jsonError("Unable to load your nutrition profile right now.", 500);
  }
}

export async function PUT(request: Request) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    const rawBody = await request.json();
    const parsed = nutritionProfileUpdateSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message ?? "Invalid nutrition profile details.";
      return jsonError(firstIssue, 400);
    }

    await connectToDatabase();
    await getOrCreateNutritionProfile(authCheck.userId);

    const updateData = { ...parsed.data };
    // Never retain pregnancy trimester unless lifeStage is explicitly Pregnancy
    if (updateData.lifeStage && updateData.lifeStage !== "Pregnancy") {
      updateData.trimester = null;
    }

    await NutritionProfile.findOneAndUpdate(
      { userId: toObjectId(authCheck.userId) },
      { $set: updateData },
      { new: true }
    );

    const profile = await getOrCreateNutritionProfile(authCheck.userId);
    return jsonSuccess({ profile }, "Nutrition targets & preferences saved");
  } catch (error) {
    console.error("PUT /api/nutritech/profile error:", error);
    return jsonError("Unable to save your nutrition profile right now.", 500);
  }
}
