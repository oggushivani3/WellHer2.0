import dns from "node:dns";
import mongoose from "mongoose";

/**
 * Global cache prevents creating a new MongoDB connection on every hot reload
 * in development (`next dev`) or across repeated server invocations.
 */
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.mongooseCache ?? {
  conn: null,
  promise: null,
};

globalThis.mongooseCache = cached;

const READY_STATE_LABELS: Record<number, string> = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

function readCleanMongoUri(): string {
  let uri = process.env.MONGODB_URI?.trim() ?? "";
  // Strip accidental surrounding quotes or trailing semicolons from dashboard copy-paste
  uri = uri.replace(/^["']|["';]+$/g, "").trim();

  // Sanitize malformed `w=` writeConcern query parameter (prevents MongoWriteConcernError)
  if (uri.includes("?")) {
    const qIndex = uri.indexOf("?");
    const base = uri.slice(0, qIndex);
    const params = new URLSearchParams(uri.slice(qIndex + 1));
    const rawW = params.get("w");
    if (rawW !== null) {
      const cleanW = rawW.replace(/["';\s]/g, "").trim();
      if (cleanW === "majority" || /^[0-9]+$/.test(cleanW)) {
        params.set("w", cleanW);
      } else {
        params.set("w", "majority");
      }
    }
    const qs = params.toString();
    uri = qs ? `${base}?${qs}` : base;
  }

  return uri;
}

export function isMongoUriConfigured(): boolean {
  const uri = readCleanMongoUri();
  if (!uri) {
    return false;
  }

  // Reject unedited placeholder values from .env.example
  if (
    uri.includes("<username>") ||
    uri.includes("<password>") ||
    uri.includes("<cluster-url>")
  ) {
    return false;
  }

  return uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://");
}

export class DatabaseConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseConfigurationError";
  }
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  const uri = readCleanMongoUri();

  if (!isMongoUriConfigured() || !uri) {
    throw new DatabaseConfigurationError(
      "MONGODB_URI is not configured. Add your MongoDB Atlas connection string to frontend/.env.local and restart the dev server."
    );
  }

  if (cached.conn && cached.conn.connection.readyState === 1) {
    return cached.conn;
  }

  // If a previously cached connection dropped or closed, clear stale cache before reconnecting.
  if (cached.conn && cached.conn.connection.readyState !== 1 && cached.conn.connection.readyState !== 2) {
    cached.conn = null;
    cached.promise = null;
  }

  if (!cached.promise) {
    if (uri.startsWith("mongodb+srv://") && !process.env.VERCEL) {
      try {
        const currentDns = dns.getServers();
        if (
          currentDns.length === 0 ||
          currentDns.every(
            (ip) =>
              ip === "127.0.0.1" ||
              ip === "::1" ||
              ip.startsWith("fec0:")
          )
        ) {
          dns.setServers(["8.8.8.8", "1.1.1.1"]);
        }
      } catch {
        // Ignore DNS override restrictions in managed/serverless runtimes
      }
    }

    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 12000,
      socketTimeoutMS: 45000,
      maxIdleTimeMS: 45000,
    };

    cached.promise = mongoose
      .connect(uri, opts)
      .catch(async (error: unknown) => {
        const msg = error instanceof Error ? error.message : "";
        if (uri.startsWith("mongodb+srv://") && msg.includes("querySrv") && !process.env.VERCEL) {
          try {
            dns.setServers(["8.8.8.8", "1.1.1.1"]);
          } catch {
            // Ignore DNS override errors
          }
          return mongoose.connect(uri, opts);
        }
        throw error;
      })
      .catch((error: unknown) => {
        cached.conn = null;
        cached.promise = null;
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    cached.conn = null;
    cached.promise = null;
    throw error;
  }
}

export function getDatabaseStatus(): {
  configured: boolean;
  readyState: number;
  status: string;
} {
  const readyState = (cached.conn ?? mongoose).connection.readyState;
  return {
    configured: isMongoUriConfigured(),
    readyState,
    status: READY_STATE_LABELS[readyState] ?? "unknown",
  };
}
