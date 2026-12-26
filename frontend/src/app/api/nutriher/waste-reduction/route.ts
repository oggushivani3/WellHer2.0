import { z } from "zod";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateWasteReductionIdeas } from "@/lib/nutriher/food-waste-reduction";

const wasteSchema = z.object({
  ingredients: z.array(z.string().trim().max(50)).max(20).default([]),
  expiringSoon: z.array(z.string().trim().max(50)).max(20).default([]),
});

export async function POST(request: Request) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  const limit = checkRateLimit(`nutriher:waste:${authCheck.userId}`, 15, 60_000);
  if (!limit.allowed) {
    return jsonError("Please wait a moment before generating more recipes.", 429);
  }

  try {
    const rawBody = await request.json();
    const parsed = wasteSchema.safeParse(rawBody);
    if (!parsed.success) {
      return jsonError("Please enter valid ingredient names.", 400);
    }

    const result = await generateWasteReductionIdeas(
      parsed.data.ingredients,
      parsed.data.expiringSoon
    );
    return jsonSuccess(result, "Zero-waste ideas generated");
  } catch (error) {
    console.error("POST /api/nutriher/waste-reduction error:", error);
    return jsonError("Unable to generate recipe ideas right now.", 500);
  }
}
