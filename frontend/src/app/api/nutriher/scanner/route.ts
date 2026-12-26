import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { checkRateLimit } from "@/lib/rate-limit";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import MealAssistantSession from "@/models/MealAssistantSession";
import { runFoodImageScan } from "@/lib/nutriher/ai-food-scanner";
import { toObjectId } from "@/lib/nutritech/summary";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

export async function POST(request: Request) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  const limit = checkRateLimit(`nutriher:scanner:${authCheck.userId}`, 10, 60_000);
  if (!limit.allowed) {
    return jsonError("Too many scan requests. Please wait a minute and try again.", 429);
  }

  try {
    const formData = await request.formData();
    const file = formData.get("image");
    const note = String(formData.get("note") ?? "").trim().slice(0, 200);

    if (!(file instanceof File)) {
      return jsonError("Please upload a meal photograph (JPEG, PNG, or WebP).", 400);
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return jsonError("Unsupported file type. Upload JPEG, PNG, or WebP only.", 400);
    }
    if (file.size <= 0 || file.size > MAX_BYTES) {
      return jsonError("Image must be smaller than 4 MB.", 400);
    }

    await connectToDatabase();
    const user = await User.findById(authCheck.userId).select("consent").lean();
    if (!user?.consent?.aiAssistantConsent) {
      return jsonError(
        "Enable AI Assistant consent inside Profile & Privacy before running photo analysis.",
        403
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const dataUrl = `data:${file.type};base64,${base64}`;

    // Never writes uploaded image to disk or public folder
    const result = await runFoodImageScan(dataUrl, note);

    await MealAssistantSession.create({
      userId: toObjectId(authCheck.userId),
      mode: "food_scan",
      promptSummary: note || `Photo scan (${file.type})`,
      responseSummary: `${result.items.length} item(s) estimated — ${result.confidenceNote}`,
      usedAiProvider: result.provider,
    });

    return jsonSuccess(result, "Food scan processed");
  } catch (error) {
    console.error("POST /api/nutriher/scanner error:", error);
    return jsonError("Unable to analyze this image right now.", 500);
  }
}
