import { z } from "zod";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { connectToDatabase } from "@/lib/mongodb";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isGrokConfigured } from "@/lib/nutriher/grok";
import { generateAiMealPlan } from "@/lib/nutritech/ai-meal-planner";
import { getOrCreateNutritionProfile, toObjectId } from "@/lib/nutritech/summary";
import MealAssistantSession from "@/models/MealAssistantSession";
import User from "@/models/User";

const requestSchema = z.object({
  planType: z.enum(["daily", "weekly"]),
  budgetTier: z.enum(["low", "moderate", "flexible"]),
  cuisinePreference: z.enum(["Indian", "International", "Both"]),
});

export async function POST(request: Request) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  const limit = checkRateLimit(
    `nutritech:meal-plan-ai:${authCheck.userId}:${getClientIp(request)}`,
    5,
    60_000
  );
  if (!limit.allowed) {
    return jsonError(
      `Too many AI plan requests. Please wait ${limit.retryAfterSeconds}s and try again.`,
      429
    );
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = requestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return jsonError(
        parsed.error.issues[0]?.message ?? "Invalid meal plan settings.",
        400
      );
    }

    await connectToDatabase();
    const user = await User.findById(authCheck.userId).select("consent").lean();
    if (!user?.consent?.aiAssistantConsent) {
      return jsonError(
        "Enable AI Assistant consent in Profile & Privacy to generate an AI meal plan.",
        403
      );
    }
    if (!isGrokConfigured()) {
      return jsonError(
        "Live AI is not configured. Add GROQ_API_KEY to frontend/.env.local or use the built-in meal templates.",
        503
      );
    }

    const profile = await getOrCreateNutritionProfile(authCheck.userId);
    const result = await generateAiMealPlan({
      ...parsed.data,
      profile,
    });
    if (!result.ok) {
      console.error("POST /api/nutritech/meal-plans/generate AI failed:", result.message);
      return jsonError(result.message, 502);
    }

    await MealAssistantSession.create({
      userId: toObjectId(authCheck.userId),
      mode: "generate_plan",
      promptSummary: `${parsed.data.planType} ${parsed.data.budgetTier} ${parsed.data.cuisinePreference} plan`,
      responseSummary: `${result.plan.title} (${result.plan.days.length} day(s))`,
      usedAiProvider: "grok",
    });

    return jsonSuccess(
      {
        plan: {
          ...result.plan,
          source: "ai" as const,
        },
      },
      "AI meal plan generated"
    );
  } catch (error) {
    console.error("POST /api/nutritech/meal-plans/generate error:", error);
    return jsonError("Unable to generate an AI meal plan right now.", 500);
  }
}
