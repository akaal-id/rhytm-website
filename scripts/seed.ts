import { db } from "../src/db";
import { categories, projectImages, projects, siteSettings } from "../src/db/schema";
import { categories as catNames, projects as mock, studio } from "../src/lib/mock-data";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

async function main() {
  await db.delete(projectImages);
  await db.delete(projects);
  await db.delete(categories);
  await db.delete(siteSettings);

  const cats = await db
    .insert(categories)
    .values(catNames.map((name, i) => ({ name, slug: slugify(name), sortOrder: i })))
    .returning();
  const catId = new Map(cats.map((c) => [c.name, c.id]));

  for (const [i, p] of mock.entries()) {
    const [row] = await db
      .insert(projects)
      .values({
        title: p.title,
        slug: p.slug,
        categoryId: catId.get(p.category),
        location: p.location,
        year: p.year,
        areaSize: p.areaSize,
        designStory: JSON.stringify(p.designStory),
        coverImageUrl: p.coverImageUrl,
        isFeatured: p.isFeatured,
        status: "published",
        sortOrder: i,
      })
      .returning();
    await db.insert(projectImages).values(
      p.images.map((img, j) => ({
        projectId: row.id,
        imageUrl: img.url,
        altText: img.alt,
        sortOrder: j,
        width: 1200,
        height: 1500,
      })),
    );
  }

  await db.insert(siteSettings).values([
    { key: "studio_name", value: studio.name },
    { key: "tagline", value: studio.tagline },
  ]);
  console.log(`Seeded ${cats.length} categories, ${mock.length} projects.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
