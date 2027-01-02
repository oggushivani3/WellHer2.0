/**
 * Server-side Groq API helper for WellHer Mental Wellbeing.
 * Never import this file into a client component.
 */

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_GROQ_MODEL = "openai/gpt-oss-20b";
const REQUEST_TIMEOUT_MS = 12_000;

export interface GroqChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface GroqCompletionResult {
  ok: true;
  content: string;
  model: string;
}

export interface GroqCompletionError {
  ok: false;
  reason: "not_configured" | "timeout" | "upstream_error" | "invalid_response";
  message: string;
}

export function isGroqConfigured(): boolean {
  return Boolean(process.env.GROQ_API_KEY?.trim());
}

export async function generateGroqCompletion(
  messages: readonly GroqChatMessage[],
  options?: { temperature?: number; maxTokens?: number }
): Promise<GroqCompletionResult | GroqCompletionError> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  const model = process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;

  if (!apiKey) {
    return {
      ok: false,
      reason: "not_configured",
      message:
        "Groq AI is not configured yet. Add GROQ_API_KEY to frontend/.env.local to enable personalised suggestions.",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(GROQ_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: options?.temperature ?? 0.6,
        max_completion_tokens: options?.maxTokens ?? 400,
        ...(model.startsWith("openai/gpt-oss-")
          ? { reasoning_effort: "low" }
          : {}),
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error(`[mentalwellbeing/ai] Groq request failed: ${response.status}`);
      return {
        ok: false,
        reason: "upstream_error",
        message: "The wellbeing AI service is temporarily unavailable. Please try again shortly.",
      };
    }

    const payload = (await response.json().catch(() => null)) as {
      choices?: Array<{ message?: { content?: string } }>;
    } | null;

    const content = payload?.choices?.[0]?.message?.content?.trim();
    if (!content) {
      return {
        ok: false,
        reason: "invalid_response",
        message: "Received an empty response from the wellbeing AI service.",
      };
    }

    return { ok: true, content, model };
  } catch (error: unknown) {
    if (error instanceof Error && error.name === "AbortError") {
      return {
        ok: false,
        reason: "timeout",
        message: "The wellbeing AI service took too long to respond. Please try again.",
      };
    }
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[mentalwellbeing/ai] Groq fetch error: ${name}`);
    return {
      ok: false,
      reason: "upstream_error",
      message: "Unable to reach the wellbeing AI service right now.",
    };
  } finally {
    clearTimeout(timer);
  }
}

export const HERMIND_SYSTEM_PROMPT = `You are WellHer's supportive, warm, non-judgmental mental wellbeing companion.
Rules:
- Offer practical, gentle, general self-care ideas (breathing, short walks, stretching, mindfulness, rest routines, journaling).
- Never diagnose, label, or treat medical or mental health conditions.
- Never claim to replace a doctor, therapist, or counsellor.
- Keep responses concise (3-4 short bullet points or one brief paragraph), calm, and realistic — avoid cringe clichés.
- If recent mood metrics are provided, reference patterns gently without alarmism.`;
