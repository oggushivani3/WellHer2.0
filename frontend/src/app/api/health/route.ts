import { NextResponse } from "next/server";
import {
  connectToDatabase,
  DatabaseConfigurationError,
  getDatabaseStatus,
} from "@/lib/mongodb";
import type { ApiResponse } from "@/types/api";

interface HealthData {
  app: string;
  database: {
    configured: boolean;
    status: string;
    name?: string;
  };
  timestamp: string;
}

/**
 * GET /api/health
 * Verifies server health and tests the shared MongoDB Atlas connection
 * without exposing credentials or connection strings.
 */
export async function GET() {
  try {
    const mongooseInstance = await connectToDatabase();
    const dbStatus = getDatabaseStatus();

    const body: ApiResponse<HealthData> = {
      success: true,
      data: {
        app: "WellHer",
        database: {
          configured: dbStatus.configured,
          status: dbStatus.status,
          name: mongooseInstance.connection.name || undefined,
        },
        timestamp: new Date().toISOString(),
      },
      message: "Database connection is healthy",
    };

    return NextResponse.json(body, { status: 200 });
  } catch (error: unknown) {
    const isConfigError = error instanceof DatabaseConfigurationError;

    // Log safe error summary only — never log MONGODB_URI or credentials.
    if (!isConfigError) {
      const errorName = error instanceof Error ? error.name : "UnknownError";
      console.error(`[health] Database connection check failed: ${errorName}`);
    }

    const body: ApiResponse = {
      success: false,
      message: isConfigError
        ? error.message
        : "Unable to connect to MongoDB Atlas. Check your connection string, database user password, and Atlas Network Access IP allowlist.",
    };

    return NextResponse.json(body, { status: 503 });
  }
}
