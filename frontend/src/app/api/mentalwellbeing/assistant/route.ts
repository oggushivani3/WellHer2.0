import mongoose from "mongoose";
import { requireAuthSession } from "@/lib/auth-session";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { connectToDatabase } from "@/lib/mongodb";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  generateGroqCompletion,
  HERMIND_SYSTEM_PROMPT,
  isGroqConfigured,
} from "@/lib/mentalwellbeing/ai";
import {
  serializeCheckIn,
  summarizeMoodPatterns,
} from "@/lib/mentalwellbeing/analytics";
import {
  CRISIS_SUPPORT_RESPONSE,
  detectCrisisSignals,
} from "@/lib/mentalwellbeing/safety";
import { assistantMessageSchema } from "@/lib/validations/mentalWellbeing";
import MentalWellbeingCheckIn from "@/models/mentalWellbeingCheckIn";
import User from "@/models/User";

const SAFE_OFFLINE_REPLY =
  "Take a calm pause for a moment. While the AI wellbeing service is not configured yet, here are a few gentle self-care options: try 4-4-6 paced breathing in Mindful Moments, stretch gently with Balasana, or write down one small thing that feels manageable right now.";

export async function POST(request: Request) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  const rateKey = `mw-assistant:${authResult.userId}:${getClientIp(request)}`;
  const rate = checkRateLimit(rateKey, 15, 10 * 60 * 1000);
  if (!rate.allowed) {
    return jsonError(
      `Too many messages in a short time. Please wait ${rate.retryAfterSeconds}s before trying again.`,
      429
    );
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = assistantMessageSchema.safeParse(rawBody);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? "Invalid message input.";
      return jsonError(msg, 400);
    }

    const { message, includeRecentContext } = parsed.data;

    // Immediate crisis/self-harm screening: do NOT continue ordinary wellness coaching.
    if (detectCrisisSignals(message)) {
      return jsonSuccess(
        {
          reply: CRISIS_SUPPORT_RESPONSE,
          safetyTriggered: true,
          source: "safety-guardrail" as const,
        },
        "Supportive safety guidance provided"
      );
    }

    await connectToDatabase();

    const user = await User.findById(authResult.userId)
      .select("consent")
      .lean();

    if (!user?.consent?.aiAssistantConsent) {
      return jsonError(
        "AI assistant consent is currently turned off. Please enable AI Assistant Consent in your WellHer profile first.",
        403
      );
    }

    if (!isGroqConfigured()) {
      return jsonSuccess(
        {
          reply: SAFE_OFFLINE_REPLY,
          safetyTriggered: false,
          source: "fallback" as const,
          notice:
            "GROQ_API_KEY is not configured in frontend/.env.local yet; showing general self-care guidance.",
        },
        "Fallback self-care guidance returned"
      );
    }

    let contextBlock = "";
    if (includeRecentContext) {
      // Only aggregated check-in metrics are included — never raw notes or private journal entries.
      const recentDocs = await MentalWellbeingCheckIn.find({
        userId: new mongoose.Types.ObjectId(authResult.userId),
      })
        .sort({ dateKey: -1 })
        .limit(5)
        .lean();

      const recent = recentDocs.map((doc) => serializeCheckIn(doc));
      const summary = summarizeMoodPatterns(recent);
      if (summary.totalCheckIns > 0) {
        contextBlock = `\n\nOptional recent check-in summary (aggregated only): ${summary.totalCheckIns} recent check-ins, most frequent mood "${summary.dominantMood}", avg mood ${summary.averageMoodScore}/5, avg stress ${summary.averageStress}/5, avg energy ${summary.averageEnergy}/5.`;
      }
    }

    const completion = await generateGroqCompletion(
      [
        {
          role: "system",
          content: `${HERMIND_SYSTEM_PROMPT}\n- Do not retain or ask for sensitive personal identifiers.\n- Suggest Mindful Moments tools (breathing exercise, gentle yoga, or 5-4-3-2-1 grounding) when helpful.`,
        },
        {
          role: "user",
          content: `${message}${contextBlock}`,
        },
      ],
      { temperature: 0.6, maxTokens: 420 }
    );

    if (!completion.ok) {
      return jsonSuccess(
        {
          reply: SAFE_OFFLINE_REPLY,
          safetyTriggered: false,
          source: "fallback" as const,
          notice: completion.message,
        },
        "Fallback guidance returned"
      );
    }

    return jsonSuccess(
      {
        reply: completion.content,
        safetyTriggered: false,
        source: "groq" as const,
      },
      "Supportive response generated"
    );
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/assistant] POST failed: ${name}`);
    return jsonError("Unable to reach the wellbeing assistant right now.", 500);
  }
}
