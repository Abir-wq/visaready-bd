import { NextResponse } from "next/server";
import { documents, visaTypes, type Text, type VisaType } from "@/data/visaRules";
import { CheckerError, checkDocument } from "@/lib/checkDocument";
import { isLang, ui, type Lang } from "@/lib/i18n";
import { isRateLimited } from "@/lib/rateLimit";

export const runtime = "nodejs";
// Seconds. One AI call can take ~15 s, and we allow up to 3 attempts.
export const maxDuration = 60;

// Vercel rejects request bodies over ~4.5 MB, so we stop a little below that.
const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

function fail(status: number, error: Text, lang: Lang) {
  return NextResponse.json({ error: error[lang] }, { status });
}

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, ui.errBadUpload, "en");
  }
  const requestedLang = form.get("lang");
  const lang: Lang = isLang(requestedLang) ? requestedLang : "en";

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) return fail(429, ui.errRateLimited, lang);

  // Never trust the browser: validate every field on the server.
  const rule = documents.find((doc) => doc.id === form.get("docId"));
  const visaType = visaTypes.find((type) => type.id === form.get("visaType"))?.id as
    | VisaType
    | undefined;
  const file = form.get("file");

  if (!rule || !visaType) return fail(400, ui.errUnknownDoc, lang);
  if (!(file instanceof File)) return fail(400, ui.errNoFile, lang);
  if (!ALLOWED_TYPES.includes(file.type)) return fail(415, ui.errFileType, lang);
  if (file.size > MAX_BYTES) return fail(413, ui.errTooLarge, lang);

  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");

  try {
    const result = await checkDocument({
      rule,
      visaType,
      lang,
      file: { base64, mimeType: file.type },
    });
    return NextResponse.json({ result });
  } catch (error) {
    if (error instanceof CheckerError) {
      return NextResponse.json({ error: error.messageIn(lang) }, { status: error.status });
    }
    return fail(500, ui.errGeneric, lang);
  }
}
