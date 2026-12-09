import { NextResponse } from "next/server";
import { documents, visaTypes, type VisaType } from "@/data/visaRules";
import { CheckerError, checkDocument } from "@/lib/checkDocument";
import { isRateLimited } from "@/lib/rateLimit";

export const runtime = "nodejs";
// Seconds. One AI call can take ~15 s, and we allow up to 3 attempts.
export const maxDuration = 60;

// Vercel rejects request bodies over ~4.5 MB, so we stop a little below that.
const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

function fail(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return fail(429, "Too many checks in a short time. Please wait a few minutes.");
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, "The upload could not be read.");
  }

  // Never trust the browser: validate every field on the server.
  const rule = documents.find((doc) => doc.id === form.get("docId"));
  const visaType = visaTypes.find((type) => type.id === form.get("visaType"))?.id as
    | VisaType
    | undefined;
  const file = form.get("file");

  if (!rule || !visaType) return fail(400, "Unknown document or visa type.");
  if (!(file instanceof File)) return fail(400, "No file was uploaded.");
  if (!ALLOWED_TYPES.includes(file.type)) {
    return fail(415, "Please upload a JPG, PNG, WEBP image or a PDF.");
  }
  if (file.size > MAX_BYTES) return fail(413, "The file is too large. The limit is 4 MB.");

  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");

  try {
    const result = await checkDocument({
      rule,
      visaType,
      file: { base64, mimeType: file.type },
    });
    return NextResponse.json({ result });
  } catch (error) {
    if (error instanceof CheckerError) return fail(error.status, error.message);
    return fail(500, "Something went wrong. Please try again.");
  }
}
