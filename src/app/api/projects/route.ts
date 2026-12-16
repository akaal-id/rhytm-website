import { NextResponse } from "next/server";
import { listCategories, listPublishedProjects } from "@/server/projects";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const kategori = new URL(req.url).searchParams.get("kategori") ?? undefined;
  const [projects, categories] = await Promise.all([
    listPublishedProjects(kategori),
    listCategories(),
  ]);
  return NextResponse.json({ projects, categories });
}
