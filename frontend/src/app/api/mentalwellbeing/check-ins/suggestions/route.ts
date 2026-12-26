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
import MentalWellbeingCheckIn from "@/models/mentalWellbeingCheckIn";
import User from "@/models/User";

const FALLBACK_TIPS = [
  "Take three slow breaths — inhale softly for 4 counts and exhale gently for 6.",
  "Step away from screens for 5 minutes and relax your shoulders and jaw.",
  "Try a beginner-friendly seated stretch or Balasana from Mindful Moments.",
  "If today felt full, keep the evening gentle with warm water and quiet rest.",
];

export async function POST(request: Request) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  const clientKey = `mw-hermind-tips:${authResult.userId}:${getClientIp(request)}`;
  const rate = checkRateLimit(clientKey, 10, 10 * 60 * 1000);
  if (!rate.allowed) {
    return jsonError(
      `Too many requests. Please wait ${rate.retryAfterSeconds}s before asking again.`,
      429
    );
  }

  try {
    await connectToDatabase();

    const user = await User.findById(authResult.userId)
      .select("consent")
      .lean();

    if (!user?.consent?.aiAssistantConsent) {
      return jsonError(
        "Enable AI assistant consent in your WellHer profile before requesting AI self-care suggestions.",
        403
      );
    }

    const recentDocs = await MentalWellbeingCheckIn.find({
      userId: new mongoose.Types.ObjectId(authResult.userId),
    })
      .sort({ dateKey: -1 })
      .limit(7)
      .lean();

    const recent = recentDocs.map((doc) => serializeCheckIn(doc));
    const summary = summarizeMoodPatterns(recent);

    if (!isGroqConfigured()) {
      return jsonSuccess(
        {
          source: "fallback" as const,
          suggestion: FALLBACK_TIPS.map((tip) => `• ${tip}`).join("\n"),
          notice:
            "Groq AI is not configured yet (GROQ_API_KEY missing in frontend/.env.local). Showing general self-care suggestions instead.",
        },
        "General self-care suggestions returned"
      );
    }

    // Only aggregated mood metrics are sent — never raw private notes or journal entries.
    const moodContext =
      summary.totalCheckIns > 0
        ? `Last ${summary.totalCheckIns} check-ins: most common mood "${summary.dominantMood}", average mood ${summary.averageMoodScore}/5, average stress ${summary.averageStress}/5, average energy ${summary.averageEnergy}/5. Latest mood: "${recent[0]?.mood}".`
        : "The user has not logged any mood check-ins yet.";

    const completion = await generateGroqCompletion(
      [
        { role: "system", content: HERMIND_SYSTEM_PROMPT },
        {
          role: "user",
          content: `Based gently on this recent wellness summary, suggest 3 short, supportive general self-care ideas (including one calming breathing or gentle yoga idea from Mindful Moments). Do not diagnose or claim medical effects.\n\nSummary: ${moodContext}`,
        },
      ],
      { temperature: 0.65, maxTokens: 320 }
    );

    if (!completion.ok) {
      return jsonSuccess(
        {
          source: "fallback" as const,
          suggestion: FALLBACK_TIPS.map((tip) => `• ${tip}`).join("\n"),
          notice: completion.message,
        },
        "General self-care suggestions returned"
      );
    }

    return jsonSuccess(
      {
        source: "groq" as const,
        suggestion: completion.content,
        notice:
          "Generated using your aggregated mood pattern only (notes and journals are never shared). General self-care guidance, not medical advice.",
      },
      "AI self-care suggestions generated"
    );
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/check-ins/suggestions] POST failed: ${name}`);
    return jsonError("Unable to generate suggestions right now.", 500);
  }
}
