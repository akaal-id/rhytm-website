import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { inquiries, projects } from "@/db/schema";

export type InquiryInput = {
  name: string;
  email: string;
  phone?: string;
  projectType?: string;
  message: string;
  projectSlug?: string;
};

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

/** Validasi manual; kembalikan data bersih atau daftar galat per kolom. */
export function validateInquiry(raw: unknown):
  | { ok: true; data: InquiryInput }
  | { ok: false; errors: Record<string, string> } {
  const b = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const data: InquiryInput = {
    name: clean(b.name, 120),
    email: clean(b.email, 200),
    phone: clean(b.phone, 40) || undefined,
    projectType: clean(b.projectType, 60) || undefined,
    message: clean(b.message, 3000),
    projectSlug: clean(b.projectSlug, 120) || undefined,
  };
  const errors: Record<string, string> = {};
  if (data.name.length < 2) errors.name = "Name is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = "Please enter a valid email.";
  if (data.phone && !/^[+\d][\d\s-]{6,}$/.test(data.phone)) errors.phone = "Please enter a valid phone number.";
  if (data.message.length < 10) errors.message = "Message must be at least 10 characters.";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

export async function createInquiry(data: InquiryInput) {
  let projectId: string | null = null;
  if (data.projectSlug) {
    const [p] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.slug, data.projectSlug))
      .limit(1);
    projectId = p?.id ?? null;
  }
  const [row] = await db
    .insert(inquiries)
    .values({
      name: data.name,
      email: data.email,
      phone: data.phone,
      projectType: data.projectType,
      message: data.message,
      projectId,
    })
    .returning({ id: inquiries.id });
  return row;
}

// Pembatas laju sederhana per IP (dalam memori; cukup untuk satu instance).
const hits = new Map<string, number[]>();
export function rateLimited(key: string, max = 5, windowMs = 10 * 60_000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}
