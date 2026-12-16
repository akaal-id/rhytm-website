import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { HeroSlider } from "@/components/hero-slider";
import { Reveal } from "@/components/reveal";
import { SectionFrame } from "@/components/section-frame";
import {
  categories,
  featuredProjects,
  projects,
  type Category,
} from "@/lib/mock-data";
import styles from "./home.module.css";

const ProcessSection = dynamic(() =>
  import("@/components/process-section").then((m) => m.ProcessSection)
);
const GalleryShowcase = dynamic(() =>
  import("@/components/gallery-showcase").then((m) => m.GalleryShowcase)
);
const FaqCtaSection = dynamic(() =>
  import("@/components/faq-cta-section").then((m) => m.FaqCtaSection)
);

const principles = [
  {
    title: "Light comes first",
    text: "Every design begins with solar orientation, natural airflow, and shadow rather than outward form.",
  },
  {
    title: "Honest materials",
    text: "Timber, concrete, stone, and glass are left expressive and allowed to weather gracefully over time.",
  },
  {
    title: "Rooms that breathe",
    text: "Openings, ceiling height, and quiet pauses make spaces feel generous without excess footprint.",
  },
];

const disciplineInfo: Record<Category, { label: string; desc: string }> = {
  Rumah: {
    label: "Residential",
    desc: "Private homes shaped around daylight, cross-ventilation, and the daily cadence of family life.",
  },
  Komersial: {
    label: "Commercial",
    desc: "Hospitality, retail, and workspaces defined by intuitive circulation and tactile material presence.",
  },
  Interior: {
    label: "Interior",
    desc: "Calm spatial compositions balancing proportion, acoustic warmth, joinery, and considered lighting.",
  },
};

export function Home() {
  const disciplineCards = categories.map((cat) => {
    const matching = projects.filter((p) => p.category === cat);
    const ref = matching[0] ?? projects[0];
    const plate = ref.images[1] ?? {
      url: ref.coverImageUrl,
      alt: ref.coverAlt,
    };
    return {
      category: cat,
      label: disciplineInfo[cat].label,
      desc: disciplineInfo[cat].desc,
      plateUrl: plate.url,
      plateAlt: plate.alt,
    };
  });

  return (
    <main>
      <HeroSlider projects={featuredProjects} />

      {/* Studio Intro & Principles */}
      <SectionFrame>
        <div className={styles.introGrid}>
          <Reveal className={styles.introHeadingCol}>
            <h2 className={`display text-balance ${styles.introHeading}`}>
              <span>Architecture tuned to natural light, </span>
              <span className={styles.introHeadingMuted}>
                honest materials, and quiet space.
              </span>
            </h2>
          </Reveal>

          <Reveal delay={0.08} className={styles.introBodyCol}>
            <p className={styles.introBody}>
              Rhythm Atelier is an architecture and interior studio crafting
              residences, commercial spaces, and interiors. We believe enduring
              buildings feel calm, age gracefully, and stay close to the lives
              within them.
            </p>
            <Link href="/tentang" className={styles.introLink}>
              About the studio →
            </Link>
          </Reveal>
        </div>

        <div className={styles.principlesGrid}>
          {principles.map((item, idx) => (
            <div key={item.title} className={styles.principleCell}>
              <Reveal delay={idx * 0.08}>
                <h3 className={`display ${styles.principleTitle}`}>
                  {item.title}
                </h3>
                <p className={styles.principleText}>{item.text}</p>
              </Reveal>
            </div>
          ))}
        </div>
      </SectionFrame>

      {/* Disciplines */}
      <SectionFrame>
        <div className={styles.disciplinesHeader}>
          <Reveal>
            <h2 className={`display ${styles.disciplinesTitle}`}>
              Spaces we design
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <Link href="/karya" className={styles.disciplinesLink}>
              View all works →
            </Link>
          </Reveal>
        </div>

        <div className={styles.disciplinesGrid}>
          {disciplineCards.map((item, idx) => (
            <Link
              key={item.category}
              href={`/karya?kategori=${encodeURIComponent(item.category)}`}
              className={styles.disciplineCard}
            >
              <div className={styles.cardMedia}>
                <Reveal
                  delay={idx * 0.08}
                  y={16}
                  className={styles.cardMediaReveal}
                >
                  <Image
                    src={item.plateUrl}
                    alt={item.plateAlt}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className={styles.cardImage}
                  />
                </Reveal>
              </div>

              <div className={styles.cardBody}>
                <Reveal delay={idx * 0.08 + 0.06} y={14}>
                  <div className={styles.cardTitleRow}>
                    <h3 className={`display ${styles.cardTitle}`}>
                      {item.label}
                    </h3>
                    <span aria-hidden className={styles.cardArrow}>
                      →
                    </span>
                  </div>
                  <p className={styles.cardDesc}>{item.desc}</p>
                </Reveal>
              </div>
            </Link>
          ))}
        </div>
      </SectionFrame>

      <ProcessSection />

      <GalleryShowcase projects={projects} />

      <FaqCtaSection />
    </main>
  );
}
