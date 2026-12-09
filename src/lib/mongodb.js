import crypto from "node:crypto";
import { MongoClient } from "mongodb";

export function isMongoConfigured() {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
}

export async function getDatabase() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (!globalThis._mongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    globalThis._mongoClientPromise = client.connect().catch((err) => {
      globalThis._mongoClientPromise = null;
      throw err;
    });
  }

  const client = await globalThis._mongoClientPromise;
  const dbName = process.env.MONGODB_DB?.trim() || "portfolio";
  return client.db(dbName);
}

export function verifyAdminSecret(request) {
  const expected = process.env.ADMIN_SECRET?.trim();
  if (!expected) {
    return { ok: false, status: 503, error: "Admin writes are disabled on this server" };
  }

  const bearer = request.headers.get("authorization");
  const headerSecret =
    bearer && bearer.toLowerCase().startsWith("bearer ")
      ? bearer.slice(7).trim()
      : request.headers.get("x-admin-secret")?.trim() || "";

  if (!headerSecret) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  const providedBuf = Buffer.from(headerSecret, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");

  if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  return { ok: true };
}
