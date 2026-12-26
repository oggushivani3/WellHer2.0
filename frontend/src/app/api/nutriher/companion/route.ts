import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { checkRateLimit } from "@/lib/rate-limit";
import User from "@/models/User";
import MealAssistantSession from "@/models/MealAssistantSession";
import {
  getDailyTrackerBundle,
  getOrCreateNutritionProfile,
  toObjectId,
} from "@/lib/nutritech/summary";
import { runNutritionCompanion } from "@/lib/nutriher/ai-companion";

const companionSchema = z.object({
  mode: z.enum(["ask", "generate_plan", "modify_meal"]),
  prompt: z.string().trim().min(2, "Please enter a question or meal.").max(600),
});

export async function POST(request: Request) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  const limit = checkRateLimit(`nutriher:companion:${authCheck.userId}`, 15, 60_000);
  if (!limit.allowed) {
    return jsonError("Rate limit reached. Please pause briefly before asking again.", 429);
  }

  try {
    const rawBody = await request.json();
    const parsed = companionSchema.safeParse(rawBody);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid request.", 400);
    }

    await connectToDatabase();
    const [user, profile, bundle] = await Promise.all([
      User.findById(authCheck.userId).select("consent").lean(),
      getOrCreateNutritionProfile(authCheck.userId),
      getDailyTrackerBundle(authCheck.userId),
    ]);

    const hasAiConsent = Boolean(user?.consent?.aiAssistantConsent);
    const activeDays = bundle.recentDays.filter(
      (d) => d.entryCount > 0 || d.waterMl > 0
    );
    const avgCal =
      activeDays.length > 0
        ? Math.round(
            activeDays.reduce((s, d) => s + d.calories, 0) / activeDays.length
          )
        : 0;
    const avgWater =
      activeDays.length > 0
        ? Math.round(
            activeDays.reduce((s, d) => s + d.waterMl, 0) / activeDays.length
          )
        : 0;

    if (!hasAiConsent) {
      return jsonSuccess(
        {
          reply:
            "AI Assistant consent is currently turned off in your **Profile & Privacy** settings. Enable it anytime if you'd like live personalized AI replies—or explore **Life-Stage Care** and **Smart Budget Meal Planner** offline!",
          provider: "fallback",
          grokConfigured: Boolean(process.env.XAI_API_KEY?.trim()),
          disclaimer: "Privacy-first: no data is sent to external AI without your consent.",
          consentRequired: true,
        },
        "Consent check complete"
      );
    }

    const result = await runNutritionCompanion({
      mode: parsed.data.mode,
      prompt: parsed.data.prompt,
      profile,
      recentCaloriesAvg: avgCal,
      recentWaterAvgMl: avgWater,
    });

    await MealAssistantSession.create({
      userId: toObjectId(authCheck.userId),
      mode: parsed.data.mode,
      promptSummary: parsed.data.prompt,
      responseSummary: result.reply.slice(0, 3800),
      usedAiProvider: result.provider,
    });

    return jsonSuccess(result, "Nutrition companion response ready");
  } catch (error) {
    console.error("POST /api/nutriher/companion error:", error);
    return jsonError("Unable to reach the nutrition companion right now.", 500);
  }
}
