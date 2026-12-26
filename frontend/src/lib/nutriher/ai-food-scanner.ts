/**
 * Feature 4: AI Food Scanner helper
 * Uses server-side Grok Vision when XAI_API_KEY is configured, with an honest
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

export async function runFoodImageScan(
  dataUrl: string,
  note: string
): Promise<FoodScanResponse> {
  const configured = isGrokConfigured();

  if (configured) {
    const result = await analyzeFoodImageWithGrok(dataUrl, note);
    if (result.ok) {
      try {
        const cleaned = result.text
          .replace(/^```json\s*/i, "")
          .replace(/```$/i, "")
          .trim();
        const parsed = JSON.parse(cleaned) as Partial<FoodScanResponse>;
        if (Array.isArray(parsed.items) && parsed.items.length > 0) {
          return {
            provider: "grok",
            grokConfigured: true,
            items: parsed.items.map((item) => ({
              name: String(item.name ?? "Estimated food"),
              portion: String(item.portion ?? "1 serving"),
              calories: Math.max(0, Math.round(Number(item.calories) || 0)),
              proteinG: Math.max(0, Number((Number(item.proteinG) || 0).toFixed(1))),
              carbsG: Math.max(0, Number((Number(item.carbsG) || 0).toFixed(1))),
              fatG: Math.max(0, Number((Number(item.fatG) || 0).toFixed(1))),
              fiberG: Math.max(0, Number((Number(item.fiberG) || 0).toFixed(1))),
            })),
            confidenceNote:
              parsed.confidenceNote ||
              "AI estimates depend on lighting, oil, and hidden ingredients.",
            disclaimer:
              parsed.disclaimer ||
              "Approximate estimate only — confirm or edit values before saving to your diary.",
          };
        }
      } catch {
        // Fall through to honest fallback message
      }
    }
  }

  return {
    provider: "fallback",
    grokConfigured: configured,
    items: [],
    confidenceNote: configured
      ? "Live AI vision returned an unreadable response. Try a clearer photo or log manually in the Food Diary."
      : "Live photo scanning is waiting for XAI_API_KEY in frontend/.env.local. Until then, use the searchable Food Diary or create a custom food.",
    disclaimer:
      "WellHer never fabricates nutrition values from an image when AI vision is offline.",
  };
}
