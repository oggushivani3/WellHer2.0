import type { Session } from "next-auth";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { jsonError } from "@/lib/api-response";

export type AuthCheckResult =
  | { authenticated: true; session: Session; userId: string }
  | { authenticated: false; response: NextResponse };

/**
 * Shared server-side authentication helper for ALL protected API routes
 * (Common, NutriTech, FemTech, and Mental Wellbeing).
 * Always derives `userId` from the verified session — never from client input.
 */
export async function requireAuthSession(): Promise<AuthCheckResult> {
  const session = await auth();
  const userId = session?.user?.id;

  if (!session || !userId) {
    return {
      authenticated: false,
      response: jsonError("Authentication required. Please log in.", 401),
    };
  }

  return { authenticated: true, session, userId };
}
