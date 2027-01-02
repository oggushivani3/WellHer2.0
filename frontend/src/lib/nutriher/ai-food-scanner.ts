/**
 * Feature 4: AI Food Scanner helper
 * Uses server-side Groq Vision when GROQ_API_KEY is configured, with an honest
 * safe fallback when unconfigured. Never stores uploaded photos publicly.
 */
import { analyzeFoodImageWithGrok, isGrokConfigured } from "./grok";

export interface ScannedFoodEstimate {
  name: string;
  portion: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
}

export interface FoodScanResponse {
  provider: "grok" | "fallback";
  grokConfigured: boolean;
  items: ScannedFoodEstimate[];
  confidenceNote: string;
  disclaimer: string;
}

function extractJsonObject(text: string): string {
  const start = text.indexOf("{");
  if (start < 0) {
    throw new SyntaxError("Response does not contain a JSON object.");
  }

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = start; index < text.length; index += 1) {
    const char = text[index];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
    } else if (char === "{") {
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return text.slice(start, index + 1);
      }
    }
  }

  throw new SyntaxError("Response contains an incomplete JSON object.");
}

export async function runFoodImageScan(
  dataUrl: string,
  note: string
): Promise<FoodScanResponse> {
  const configured = isGrokConfigured();
  let failureNote = configured
    ? "Live AI vision returned an unreadable response. Try a clearer photo or log manually in the Food Diary."
    : "Live photo scanning is waiting for GROQ_API_KEY in frontend/.env.local. Until then, use the searchable Food Diary or create a custom food.";

  if (configured) {
    const result = await analyzeFoodImageWithGrok(dataUrl, note);
    if (result.ok) {
      try {
        const parsed: unknown = JSON.parse(extractJsonObject(result.text));
        if (
          typeof parsed === "object" &&
          parsed !== null &&
          "items" in parsed &&
          Array.isArray(parsed.items) &&
          parsed.items.length > 0
        ) {
          return {
            provider: "grok",
            grokConfigured: true,
            items: parsed.items.map((item: unknown) => {
              const food =
                typeof item === "object" && item !== null
                  ? (item as Record<string, unknown>)
                  : {};
              return {
                name: String(food.name ?? "Estimated food"),
                portion: String(food.portion ?? "1 serving"),
                calories: Math.max(0, Math.round(Number(food.calories) || 0)),
                proteinG: Math.max(0, Number((Number(food.proteinG) || 0).toFixed(1))),
                carbsG: Math.max(0, Number((Number(food.carbsG) || 0).toFixed(1))),
                fatG: Math.max(0, Number((Number(food.fatG) || 0).toFixed(1))),
                fiberG: Math.max(0, Number((Number(food.fiberG) || 0).toFixed(1))),
              };
            }),
            confidenceNote:
              ("confidenceNote" in parsed && typeof parsed.confidenceNote === "string"
                ? parsed.confidenceNote
                : "") ||
              "AI estimates depend on lighting, oil, and hidden ingredients.",
            disclaimer:
              ("disclaimer" in parsed && typeof parsed.disclaimer === "string"
                ? parsed.disclaimer
                : "") ||
              "Approximate estimate only — confirm or edit values before saving to your diary.",
          };
        }
        console.warn("Groq food scan response did not contain a non-empty items array.");
      } catch (error) {
        console.warn(
          "Groq food scan response was not valid JSON:",
          error instanceof Error ? error.message : "Unknown parse error"
        );
      }
    } else {
      console.warn("Groq food scan request failed:", result.error ?? "Unknown provider error");
      failureNote =
        "Live AI vision could not process this scan. Check the configured Groq vision model and API key, then try again.";
    }
  }

  return {
    provider: "fallback",
    grokConfigured: configured,
    items: [],
    confidenceNote: failureNote,
    disclaimer:
      "WellHer never fabricates nutrition values from an image when AI vision is offline.",
  };
}
