import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { Binary } from "mongodb";
import { getDatabase, isMongoConfigured, verifyAdminSecret } from "@/lib/mongodb";
import { createRateLimiter, getClientIp, verifySameOrigin } from "@/lib/security";

export const runtime = "nodejs";

const MAX_PDF_BYTES = 5 * 1024 * 1024;
const MAX_MULTIPART_BYTES = 5_500_000;
const SAFE_DOWNLOAD_NAME = "Tanmay_Kumar_Swain_Resume.pdf";
const isAdminLimited = createRateLimiter({ maxAttempts: 5, windowMs: 15 * 60_000 });

function hasPdfMagicBytes(buffer) {
  return (
    buffer.length >= 5 &&
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46 &&
    buffer[4] === 0x2d
  );
}

export async function GET(request) {
  const mode = new URL(request.url).searchParams.get("meta");

  if (isMongoConfigured()) {
    try {
      const db = await getDatabase();
      const doc = await db.collection("resumes").findOne({ _id: "active-resume" });

      if (doc && doc.data) {
        if (mode === "1") {
          return NextResponse.json({
            available: true,
            source: "database",
            filename: doc.filename || SAFE_DOWNLOAD_NAME,
            updatedAt: doc.updatedAt || null,
          });
        }

        const bytes = doc.data.buffer ? Buffer.from(doc.data.buffer) : Buffer.from(doc.data);
        return new NextResponse(bytes, {
          status: 200,
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="${SAFE_DOWNLOAD_NAME}"`,
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
          },
        });
      }
    } catch {
      // Fall through cleanly to static bundled resume
    }
  }

  try {
    const fallbackPath = path.join(process.cwd(), "public", "resume.pdf");
    if (mode === "1") {
      try {
        await fs.access(fallbackPath);
        return NextResponse.json({
          available: true,
          source: "static",
          filename: SAFE_DOWNLOAD_NAME,
          updatedAt: null,
        });
      } catch {
        return NextResponse.json({
          available: false,
          source: "none",
          filename: null,
          updatedAt: null,
        });
      }
    }

    const staticBuffer = await fs.readFile(fallbackPath);
    return new NextResponse(staticBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${SAFE_DOWNLOAD_NAME}"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Resume file not found" }, { status: 404 });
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
  if (isAdminLimited(`resume:${ip}`)) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }

  const auth = verifyAdminSecret(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (!isMongoConfigured()) {
    return NextResponse.json({ error: "Database service unavailable" }, { status: 503 });
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength && parseInt(contentLength, 10) > MAX_MULTIPART_BYTES) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "PDF file field is required" }, { status: 400 });
    }

    if (file.type && file.type !== "application/pdf") {
      return NextResponse.json({ error: "Only application/pdf uploads are permitted" }, { status: 400 });
    }

    if (file.size <= 0 || file.size > MAX_PDF_BYTES) {
      return NextResponse.json(
        { error: "File must be non-empty and at most 5 MB" },
        { status: 413 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!hasPdfMagicBytes(buffer)) {
      return NextResponse.json(
        { error: "Uploaded file is not a valid PDF document" },
        { status: 400 }
      );
    }

    const safeOriginal = String(file.name || SAFE_DOWNLOAD_NAME)
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(0, 120);

    const db = await getDatabase();
    const updatedAt = new Date().toISOString();

    await db.collection("resumes").updateOne(
      { _id: "active-resume" },
      {
        $set: {
          filename: safeOriginal,
          contentType: "application/pdf",
          size: buffer.length,
          data: new Binary(buffer),
          updatedAt,
        },
      },
      { upsert: true }
    );

    return NextResponse.json({
      success: true,
      filename: safeOriginal,
      size: buffer.length,
      updatedAt,
    });
  } catch {
    return NextResponse.json({ error: "Failed to store resume" }, { status: 500 });
  }
}
