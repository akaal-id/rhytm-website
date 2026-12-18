import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, projectImages, projects } from "@/db/schema";
import type { Project } from "@/lib/mock-data";

type Row = {
  p: typeof projects.$inferSelect;
  categoryName: string | null;
};

const emptyStory = { background: "", concept: "", material: "" };

function parseStory(raw: string | null) {
  if (!raw) return emptyStory;
  try {
    return { ...emptyStory, ...JSON.parse(raw) };
  } catch {
    return { ...emptyStory, background: raw };
  }
}

type Img = typeof projectImages.$inferSelect;

function toProjectWith({ p, categoryName }: Row, imgs: Img[]): Project {
  return {
    slug: p.slug,
    title: p.title,
    category: (categoryName ?? "Residential") as Project["category"],
    location: p.location,
    year: p.year,
    areaSize: p.areaSize ?? "",
    coverImageUrl: p.coverImageUrl ?? "",
    coverAlt: `Cover photograph of ${p.title} in ${p.location}`,
    isFeatured: p.isFeatured,
    designStory: parseStory(p.designStory),
    images: imgs.map((i) => ({ url: i.imageUrl, alt: i.altText })),
  };
}

async function toProject(row: Row): Promise<Project> {
  const imgs = await db
    .select()
    .from(projectImages)
    .where(eq(projectImages.projectId, row.p.id))
    .orderBy(asc(projectImages.sortOrder));
  return toProjectWith(row, imgs);
}

/** Proyek unggulan berstatus published; null bila belum ada. */
export async function getFeaturedProject(): Promise<Project | null> {
  const [row] = await db
    .select({ p: projects, categoryName: categories.name })
    .from(projects)
    .leftJoin(categories, eq(projects.categoryId, categories.id))
    .where(and(eq(projects.isFeatured, true), eq(projects.status, "published")))
    .orderBy(asc(projects.sortOrder))
    .limit(1);
  return row ? toProject(row) : null;
}

/** Semua proyek published, urut sort_order. Filter opsional per slug kategori. */
export async function listPublishedProjects(categorySlug?: string): Promise<Project[]> {
  const rows = await db
    .select({ p: projects, categoryName: categories.name })
    .from(projects)
    .leftJoin(categories, eq(projects.categoryId, categories.id))
    .where(
      categorySlug
        ? and(eq(projects.status, "published"), eq(categories.slug, categorySlug))
        : eq(projects.status, "published"),
    )
    .orderBy(asc(projects.sortOrder));
  if (rows.length === 0) return [];
  const imgs = await db.select().from(projectImages).orderBy(asc(projectImages.sortOrder));
  return rows.map((r) =>
    toProjectWith(r, imgs.filter((i) => i.projectId === r.p.id)),
  );
}

export async function listCategories() {
  return db
    .select({ name: categories.name, slug: categories.slug })
    .from(categories)
    .orderBy(asc(categories.sortOrder));
}

/** Detail satu proyek published berdasarkan slug; null bila tak ada atau masih draf. */
export async function getPublishedProject(slug: string): Promise<Project | null> {
  const [row] = await db
    .select({ p: projects, categoryName: categories.name })
    .from(projects)
    .leftJoin(categories, eq(projects.categoryId, categories.id))
    .where(and(eq(projects.slug, slug), eq(projects.status, "published")))
    .limit(1);
  return row ? toProject(row) : null;
}
