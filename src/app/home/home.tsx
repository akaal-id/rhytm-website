import dynamic from "next/dynamic";
import Link from "next/link";
import {
  DisciplinesSection,
  type DisciplineRowData,
} from "@/components/disciplines-section";
import { IntroSequence } from "@/components/intro-sequence";
import { Reveal } from "@/components/reveal";
import { SectionEyebrow } from "@/components/section-eyebrow";
import { SectionFrame } from "@/components/section-frame";
import { featuredProjects, getProject, projects } from "@/lib/mock-data";
import styles from "./home.module.css";

const ProcessSection = dynamic(() =>
  import("@/components/process-section").then((m) => m.ProcessSection),
);
const GalleryShowcase = dynamic(() =>
  import("@/components/gallery-showcase").then((m) => m.GalleryShowcase),
);
const FaqCtaSection = dynamic(() =>
  import("@/components/faq-cta-section").then((m) => m.FaqCtaSection),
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

// Each discipline row slides through one project's photo set.
// Five covers that stack before the hero (the hero's first slide is the sixth).
const introPhotos = projects
  .filter((p) => p.slug !== featuredProjects[0]?.slug)
  .slice(0, 5)
  .map((p) => ({ url: p.coverImageUrl, alt: p.coverAlt }));

const platesOf = (slug: string) => (getProject(slug) ?? projects[0]).images;

export function Home() {
  const disciplines: DisciplineRowData[] = [
    {
      title: "Residential",
      href: "/karya?kategori=Residential",
      architecture:
        "New homes shaped by solar orientation, cross-ventilation, massing, and site contours.",
      interior:
        "Calm rooms through zoning, custom joinery, acoustic comfort, and layered light.",
      plates: platesOf("rumah-kanopi"),
    },
    {
      title: "Commercial",
      href: "/karya?kategori=Commercial",
      architecture:
        "Workplaces and mixed-use buildings with street presence, clear cores, and durable envelopes.",
      interior:
        "Offices, studios, and retail built around daily workflow, fixtures, and tactile finishes.",
      plates: platesOf("kantor-lumen"),
    },
    {
      title: "Hospitality",
      href: "/karya",
      architecture:
        "Villas, resorts, and venues planned around arrival sequences and climate-resilient structure.",
      interior:
        "Cafés and boutique stays choreographed through seating rhythm, millwork, and atmosphere.",
      plates: platesOf("vila-batu"),
    },
  ];

  return (
    <main>
      <IntroSequence
        projects={featuredProjects}
        photos={introPhotos}
        principles={principles}
        staticAbout={
          <>
            {/* Studio Intro & Principles */}
            <SectionFrame>
              <div className={styles.introGrid}>
                <Reveal className={styles.introHeadingCol}>
                  <h2 className={`display text-balance ${styles.introHeading}`}>
                    <em>Architecture tuned to natural light,</em> honest
                    materials, and quiet space.
                  </h2>
                </Reveal>

                <Reveal delay={0.08} className={styles.introBodyCol}>
                  <p className={styles.introBody}>
                    Rhythm Atelier is an architecture and interior studio
                    crafting residences, commercial spaces, and interiors. We
                    believe enduring buildings feel calm, age gracefully, and
                    stay close to the lives within them.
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
          </>
        }
      />

      <SectionEyebrow num="01" label="Disciplines" />

      <DisciplinesSection rows={disciplines} />

      <SectionEyebrow />

      <SectionEyebrow num="02" label="Process" variant="dark" />

      <ProcessSection />

      <GalleryShowcase projects={projects} />

      <SectionEyebrow num="03" label="Questions" variant="dark" />

      <FaqCtaSection />

      <SectionEyebrow variant="dark" />
    </main>
  );
}
