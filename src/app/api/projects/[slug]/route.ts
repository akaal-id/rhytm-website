import { NextResponse } from "next/server";
import { getPublishedProject } from "@/server/projects";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const project = await getPublishedProject((await params).slug);
  if (!project) return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });
  return NextResponse.json({ project });
}
