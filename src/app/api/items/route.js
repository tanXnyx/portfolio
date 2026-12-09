import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { getDatabase, isMongoConfigured, verifyAdminSecret } from "@/lib/mongodb";
import { createRateLimiter, getClientIp, verifySameOrigin } from "@/lib/security";

export const runtime = "nodejs";

const isAdminLimited = createRateLimiter({ maxAttempts: 5, windowMs: 15 * 60_000 });

const itemSchema = z.object({
  title: z.string().trim().min(2, "Title too short").max(120, "Title too long"),
  category: z.string().trim().min(2, "Category required").max(40, "Category too long"),
  summary: z.string().trim().min(10, "Summary must be at least 10 characters").max(400),
  link: z
    .string()
    .trim()
    .url("Link must be a valid URL")
    .refine((val) => /^https:\/\//i.test(val), "Only HTTPS links are permitted")
    .optional()
    .or(z.literal("")),
});

export async function GET() {
  if (!isMongoConfigured()) {
    return NextResponse.json({ items: [] });
  }

  try {
    const db = await getDatabase();
    const docs = await db
      .collection("portfolio_items")
      .find({})
      .sort({ createdAt: -1 })
      .limit(24)
      .toArray();

    const items = docs.map((doc) => ({
      id: String(doc._id),
      title: doc.title,
      category: doc.category,
      summary: doc.summary,
      link: doc.link || "",
      createdAt: doc.createdAt || null,
    }));

    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ items: [] });
  }
}

export async function POST(request) {
  if (process.env.ENABLE_ADMIN_STUDIO !== "true") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const ip = getClientIp(request);
  if (isAdminLimited(`items:${ip}`)) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }

  const auth = verifyAdminSecret(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (!isMongoConfigured()) {
    return NextResponse.json({ error: "Database service unavailable" }, { status: 503 });
  }

  try {
    const contentLength = request.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > 16_384) {
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }

    const body = await request.json();
    const parsed = itemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const doc = {
      title: parsed.data.title,
      category: parsed.data.category,
      summary: parsed.data.summary,
      link: parsed.data.link || "",
      createdAt: new Date().toISOString(),
    };

    const result = await db.collection("portfolio_items").insertOne(doc);

    return NextResponse.json(
      {
        success: true,
        item: { id: String(result.insertedId), ...doc },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to save item" }, { status: 500 });
  }
}

export async function DELETE(request) {
  if (process.env.ENABLE_ADMIN_STUDIO !== "true") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const ip = getClientIp(request);
  if (isAdminLimited(`items:${ip}`)) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }

  const auth = verifyAdminSecret(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (!isMongoConfigured()) {
    return NextResponse.json({ error: "Database service unavailable" }, { status: 503 });
  }

  try {
    const id = new URL(request.url).searchParams.get("id") || "";
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid item id" }, { status: 400 });
    }

    const db = await getDatabase();
    await db.collection("portfolio_items").deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to remove item" }, { status: 500 });
  }
}
