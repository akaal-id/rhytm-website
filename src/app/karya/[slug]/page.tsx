import Image from "next/image";
import { Parallax } from "@/components/parallax";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { PageTitle } from "@/components/page-title";
import { PhotoGallery } from "@/components/photo-gallery";
import { Reveal } from "@/components/reveal";
import { SectionEyebrow } from "@/components/section-eyebrow";
import { SectionFrame } from "@/components/section-frame";
import { getNeighbours, getProject, projects, takt } from "@/lib/mock-data";
import styles from "./project-detail.module.css";
import { Chevron } from "@/components/chevron";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return { title: "Project not found" };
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
    ["Category", project.category],
    ["Location", project.location],
    ["Year", String(project.year)],
    ["Area", project.areaSize],
  ];
  const story3: [string, string][] = [
    ["Background", story.background],
    ["Concept", story.concept],
    ["Material", story.material],
  ];
  const colClasses = [styles.storyCol0, styles.storyCol1, styles.storyCol2];

  return (
    <main>
      <SectionFrame>
        <div className={styles.headerWrap}>
          <Reveal>
            <Link href="/karya" className={`label ${styles.backLink}`}>
              <Chevron dir="l" /> All work
            </Link>
          </Reveal>
          <div className={styles.titleWrap}>
            <PageTitle>
              <em>{project.title}</em>
            </PageTitle>
          </div>
        </div>

        <div className={styles.coverMedia}>
          <Reveal delay={0.08} y={16} className={styles.coverReveal}>
            <Parallax>
              <Image
                src={project.coverImageUrl}
                alt={project.coverAlt}
                fill
                priority
                sizes="(min-width: 1360px) 1360px, 100vw"
                className={styles.coverImage}
              />
            </Parallax>
          </Reveal>
        </div>
      </SectionFrame>

      <SectionEyebrow num="01" label="Overview" />

      <SectionFrame>
        <dl className={`tnum ${styles.factsGrid}`}>
          {facts.map(([k, v], idx) => (
            <Reveal key={k} delay={idx * 0.05}>
              <div>
                <dt className={`label ${styles.factLabel}`}>{k}</dt>
                <dd className={styles.factValue}>{v}</dd>
              </div>
            </Reveal>
          ))}
        </dl>

        <div className={styles.storySection}>
          <div className={styles.storyGrid}>
            {story3.map(([h, t], i) => (
              <Reveal key={h} delay={i * 0.08} className={colClasses[i]}>
                <h2 className={`display ${styles.storyColTitle}`}>{h}</h2>
                <p className={styles.storyColBody}>{t}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </SectionFrame>

      <SectionEyebrow num="02" label="Photography" />

      <SectionFrame>
        <div className={styles.gallerySection}>
          <PhotoGallery images={project.images.slice(1)} />
        </div>
      </SectionFrame>

      <SectionEyebrow num="03" label="Continue" />

      <SectionFrame>
        <nav aria-label="Other projects" className={styles.pager}>
          {[
            { p: prev, dir: "Previous" },
            { p: next, dir: "Next" },
          ].map(({ p, dir }, i) => (
            <Link
              key={dir}
              href={`/karya/${p.slug}`}
              className={`${styles.pagerLink} ${
                i === 1 ? styles.pagerNext : styles.pagerPrev
              }`}
            >
              <Reveal delay={i * 0.08}>
                <span className={`label ${styles.pagerDir}`}>{dir}</span>
                <span className={`tnum display ${styles.pagerTitle}`}>
                  {takt(p.slug)} {p.title}
                </span>
              </Reveal>
            </Link>
          ))}
        </nav>
      </SectionFrame>

      <SectionEyebrow num="04" label="Collaborate" variant="cobalt" />

      <CtaBand
        href={`/kontak?proyek=${encodeURIComponent(project.slug)}&jenis=${encodeURIComponent(project.category)}`}
        heading={`Interested in a project like ${project.title}?`}
      />

      <SectionEyebrow variant="cobalt" />
    </main>
  );
}
