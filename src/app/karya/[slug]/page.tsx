import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { PhotoGallery } from "@/components/photo-gallery";
import { Staff } from "@/components/staff";
import { getNeighbours, getProject, projects, takt } from "@/lib/mock-data";
import styles from "./project-detail.module.css";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return { title: "Proyek tidak ditemukan" };
  return {
    title: project.title,
    description: project.designStory.concept,
    openGraph: { images: [project.coverImageUrl] },
  };
}

export default async function ProjectDetailPage({ params }: Params) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const { designStory: story } = project;
  const { prev, next } = getNeighbours(slug);
  const facts: [string, string][] = [
    ["Takt", takt(slug)],
    ["Kategori", project.category],
    ["Lokasi", project.location],
    ["Tahun", String(project.year)],
    ["Luas", project.areaSize],
  ];
  const story3: [string, string][] = [
    ["Latar belakang", story.background],
    ["Konsep", story.concept],
    ["Material", story.material],
  ];
  const colClasses = [styles.storyCol0, styles.storyCol1, styles.storyCol2];

  return (
    <main>
      <div className={styles.headerWrap}>
        <Link href="/karya" className={`label ${styles.backLink}`}>
          ← Semua karya
        </Link>
        <div className={styles.titleWrap}>
          <Staff>
            <h1 className="staff-title display rise">{project.title}</h1>
          </Staff>
        </div>
      </div>

      <div className={styles.coverMedia}>
        <Image
          src={project.coverImageUrl}
          alt={project.coverAlt}
          fill
          priority
          sizes="100vw"
          className={styles.coverImage}
        />
      </div>

      <section className={styles.storySection}>
        <dl className={`tnum ${styles.factsGrid}`}>
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className={`label ${styles.factLabel}`}>{k}</dt>
              <dd className={styles.factValue}>{v}</dd>
            </div>
          ))}
        </dl>

        <div className={styles.storyGrid}>
          {story3.map(([h, t], i) => (
            <div key={h} className={colClasses[i]}>
              <h2 className={`display ${styles.storyColTitle}`}>{h}</h2>
              <p className={styles.storyColBody}>{t}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.gallerySection}>
        <PhotoGallery images={project.images.slice(1)} />
      </section>

      <nav aria-label="Proyek lain" className={styles.pager}>
        {[
          { p: prev, dir: "Sebelumnya" },
          { p: next, dir: "Berikutnya" },
        ].map(({ p, dir }, i) => (
          <Link
            key={dir}
            href={`/karya/${p.slug}`}
            className={`${styles.pagerLink} ${
              i === 1 ? styles.pagerNext : styles.pagerPrev
            }`}
          >
            <span className={`label ${styles.pagerDir}`}>{dir}</span>
            <span className={`tnum display ${styles.pagerTitle}`}>
              {takt(p.slug)} {p.title}
            </span>
          </Link>
        ))}
      </nav>

      <CtaBand
        href={`/kontak?proyek=${encodeURIComponent(project.slug)}&jenis=${encodeURIComponent(project.category)}`}
        heading={`Tertarik dengan proyek seperti ${project.title}?`}
      />
    </main>
  );
}
