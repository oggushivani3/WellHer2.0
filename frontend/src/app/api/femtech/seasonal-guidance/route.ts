import { z } from "zod";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { connectToDatabase } from "@/lib/mongodb";
import { askGrokNutritionText, isGrokConfigured } from "@/lib/nutriher/grok";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { SEASONAL_GUIDANCE_TOPICS } from "@/lib/femtech/seasonal-guidance-topics";
import User from "@/models/User";

const requestSchema = z.object({
  topic: z.enum(SEASONAL_GUIDANCE_TOPICS.map((topic) => topic.id) as [
    (typeof SEASONAL_GUIDANCE_TOPICS)[number]["id"],
    ...(typeof SEASONAL_GUIDANCE_TOPICS)[number]["id"][],
  ]),
});

const SYSTEM_PROMPT = [
  "You provide general, educational women's-health information, not medical care.",
  "Give brief, practical, low-risk prevention or comfort suggestions for the selected seasonal topic.",
  "Do not diagnose, claim the user has an illness, prescribe or recommend medicines, supplements, or herbal treatments, or promise a cure.",
  "Do not assume pregnancy or any other personal health status.",
  "Include a short note about when to contact a clinician and urgent warning signs relevant to the topic.",
  "Use calm plain language and at most 5 concise bullets. End by saying this is general information, not a diagnosis.",
].join(" ");

export async function POST(request: Request) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  const limit = checkRateLimit(
    `femtech:seasonal-guidance:${authCheck.userId}:${getClientIp(request)}`,
    8,
    60_000
  );
  if (!limit.allowed) {
    return jsonError(
      `Too many requests. Please wait ${limit.retryAfterSeconds}s and try again.`,
      429
    );
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = requestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return jsonError(
        parsed.error.issues[0]?.message ?? "Choose a seasonal health topic.",
        400
      );
    }

    await connectToDatabase();
    const user = await User.findById(authCheck.userId).select("consent").lean();
    if (!user?.consent?.aiAssistantConsent) {
      return jsonError(
        "Enable AI Assistant consent in Profile & Privacy to request AI guidance.",
        403
      );
    }
    if (!isGrokConfigured()) {
      return jsonError(
        "Live AI is not configured. Add GROQ_API_KEY to frontend/.env.local.",
        503
      );
    }

    const topic = SEASONAL_GUIDANCE_TOPICS.find(
      (item) => item.id === parsed.data.topic
    );
    if (!topic) {
      return jsonError("Choose a seasonal health topic.", 400);
    }

    const completion = await askGrokNutritionText(
      SYSTEM_PROMPT,
      `Provide general guidance for: ${topic.focus}.`,
      { maxTokens: 350 }
    );
    if (!completion.ok) {
      console.warn(
        "POST /api/femtech/seasonal-guidance AI request failed:",
        completion.error ?? "Unknown provider error"
      );
      return jsonError(
        "AI guidance is temporarily unavailable. Please try again later.",
        502
      );
    }

    return jsonSuccess(
      {
        topic: topic.id,
        guidance: completion.text,
        disclaimer:
          "General educational information only. This is not a diagnosis or a substitute for care from a qualified clinician.",
      },
      "Seasonal guidance generated"
    );
  } catch (error) {
    console.error("POST /api/femtech/seasonal-guidance error:", error);
    return jsonError("Unable to generate seasonal guidance right now.", 500);
  }
}
