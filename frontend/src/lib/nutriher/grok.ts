/**
 * Server-side xAI Grok API client for NutriHer.
 * NEVER import this file in client components — XAI_API_KEY must stay server-only.
 */

const XAI_API_URL = "https://api.x.ai/v1/chat/completions";
const DEFAULT_TEXT_MODEL = process.env.XAI_MODEL?.trim() || "grok-2-latest";
const DEFAULT_VISION_MODEL = process.env.XAI_VISION_MODEL?.trim() || "grok-2-vision-1212";
const REQUEST_TIMEOUT_MS = 15000;

export function isGrokConfigured(): boolean {
  const key = process.env.XAI_API_KEY?.trim();
  if (!key) return false;
  if (key.includes("your-api-key") || key.includes("<")) return false;
  return key.length >= 12;
}

interface GrokResult {
  ok: boolean;
  text: string;
  provider: "grok" | "fallback";
  error?: string;
}

async function callGrokChat(
  messages: unknown[],
  model: string,
  maxTokens = 700
): Promise<GrokResult> {
  if (!isGrokConfigured()) {
    return {
      ok: false,
      text: "",
      provider: "fallback",
      error: "XAI_API_KEY is not configured yet.",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(XAI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.XAI_API_KEY!.trim()}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.5,
        max_tokens: maxTokens,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        text: "",
        provider: "fallback",
        error: `AI provider returned HTTP ${response.status}.`,
      };
    }

    const json = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text = json.choices?.[0]?.message?.content?.trim() ?? "";
    if (!text) {
      return {
        ok: false,
        text: "",
        provider: "fallback",
        error: "AI provider returned an empty response.",
      };
    }

    return { ok: true, text, provider: "grok" };
  } catch (error) {
    const isAbort = error instanceof Error && error.name === "AbortError";
    return {
      ok: false,
      text: "",
      provider: "fallback",
      error: isAbort ? "AI request timed out." : "AI service temporarily unreachable.",
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function askGrokNutritionText(
  systemPrompt: string,
  userPrompt: string
): Promise<GrokResult> {
  return callGrokChat(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    DEFAULT_TEXT_MODEL
  );
}

export async function analyzeFoodImageWithGrok(
  dataUrl: string,
  userNote: string
): Promise<GrokResult> {
  const systemPrompt =
    "You are a gentle educational nutrition assistant inside WellHer. Identify visible foods in the meal photograph, estimate approximate portion sizes and rough calories/protein/carbs/fat/fiber ranges as JSON ONLY with keys: items (array of {name, portion, calories, proteinG, carbsG, fatG, fiberG}), confidenceNote (string), disclaimer (string). Never give medical diagnoses.";

  return callGrokChat(
    [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: userNote
              ? `Identify the food in this meal photo. Context: ${userNote}`
              : "Identify the food in this meal photo and estimate approximate nutrition values.",
          },
          {
            type: "image_url",
            image_url: { url: dataUrl },
          },
        ],
      },
    ],
    DEFAULT_VISION_MODEL,
    800
  );
}
