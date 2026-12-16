import { NextResponse } from "next/server";
import { getFeaturedProject } from "@/server/projects";

export const dynamic = "force-dynamic";

export async function GET() {
  const project = await getFeaturedProject();
  return NextResponse.json({ project });
}
