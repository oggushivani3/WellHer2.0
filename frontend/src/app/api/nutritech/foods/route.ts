import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { createFoodItemSchema } from "@/lib/validations/nutritech";
import FoodItem from "@/models/FoodItem";
import { ensureStarterFoodsSeeded } from "@/lib/nutritech/seed-foods";
import { serializeFoodItem, toObjectId } from "@/lib/nutritech/summary";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: Request) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    await connectToDatabase();
    await ensureStarterFoodsSeeded();

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim() ?? "";
    const cuisine = searchParams.get("cuisine")?.trim() ?? "";
    const uid = toObjectId(authCheck.userId);

    const ownershipFilter = {
      $or: [{ isStarter: true }, { createdByUserId: uid }],
    };

    const filters: Record<string, unknown>[] = [ownershipFilter];

    if (query) {
      const regex = new RegExp(escapeRegex(query), "i");
      filters.push({
        $or: [{ name: regex }, { aliases: regex }, { category: regex }],
      });
    }

    if (cuisine === "Indian" || cuisine === "International") {
      filters.push({ cuisineTag: { $in: [cuisine, "Both"] } });
    }

    const docs = await FoodItem.find({ $and: filters })
      .sort({ isStarter: 1, name: 1 })
      .limit(120)
      .lean();

    return jsonSuccess(
      { foods: docs.map(serializeFoodItem) },
      "Food catalog loaded"
    );
  } catch (error) {
    console.error("GET /api/nutritech/foods error:", error);
    return jsonError("Unable to search foods right now.", 500);
  }
}

export async function POST(request: Request) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    const rawBody = await request.json();
    const parsed = createFoodItemSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message ?? "Please check your custom food details.";
      return jsonError(firstIssue, 400);
    }

    await connectToDatabase();
    const created = await FoodItem.create({
      ...parsed.data,
      normalizedName: parsed.data.name.toLowerCase(),
      aliases: [],
      source: "User-entered custom food",
      isVerified: false,
      isStarter: false,
      createdByUserId: toObjectId(authCheck.userId),
    });

    return jsonSuccess(
      { food: serializeFoodItem(created) },
      "Custom food saved to your personal list",
      201
    );
  } catch (error) {
    console.error("POST /api/nutritech/foods error:", error);
    return jsonError("Unable to save custom food right now.", 500);
  }
}
