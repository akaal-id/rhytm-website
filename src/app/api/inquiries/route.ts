import { NextResponse } from "next/server";
import { createInquiry, rateLimited, validateInquiry } from "@/server/inquiries";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in a few minutes." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request data." }, { status: 400 });
  }

  // Honeypot: kolom "website" harus kosong; bot yang mengisinya diabaikan diam-diam.
  if (typeof (body as { website?: unknown })?.website === "string" && (body as { website: string }).website) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const result = validateInquiry(body);
  if (!result.ok) return NextResponse.json({ errors: result.errors }, { status: 422 });

  const row = await createInquiry(result.data);
  return NextResponse.json({ ok: true, id: row.id }, { status: 201 });
}
