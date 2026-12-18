import dynamic from "next/dynamic";
import Link from "next/link";
import {
  DisciplinesSection,
  type DisciplineTabData,
} from "@/components/disciplines-section";
import { HeroSlider } from "@/components/hero-slider";
import { Reveal } from "@/components/reveal";
import { SectionEyebrow } from "@/components/section-eyebrow";
import { SectionFrame } from "@/components/section-frame";
import {
  featuredProjects,
  getProject,
  projects,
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

function pickPlate(slug: string, imageIndex: number) {
  const proj = getProject(slug) ?? projects[0];
  return (
    proj.images[imageIndex] ?? {
      url: proj.coverImageUrl,
      alt: proj.coverAlt,
    }
  );
}

export function Home() {
  const disciplines: DisciplineTabData[] = [
    {
      id: "architecture",
      label: "Architecture",
      cards: [
        {
          title: "Residential",
          href: "/karya?kategori=Residential",
          desc: "New homes and structural transformations shaped around solar orientation, natural cross-ventilation, massing, and site contours.",
          ...(() => {
            const p = pickPlate("rumah-kanopi", 0);
            return { plateUrl: p.url, plateAlt: p.alt };
          })(),
        },
        {
          title: "Commercial",
          href: "/karya?kategori=Commercial",
          desc: "Workplaces, retail buildings, and mixed-use structures focused on street presence, clear circulation cores, and durable envelopes.",
          ...(() => {
            const p = pickPlate("kantor-lumen", 1);
            return { plateUrl: p.url, plateAlt: p.alt };
          })(),
        },
        {
          title: "Hospitality",
          href: "/karya",
          desc: "Villas, resorts, and destination venues crafted through masterplanning, guest arrival sequences, and climate-resilient structure.",
          ...(() => {
            const p = pickPlate("vila-batu", 1);
            return { plateUrl: p.url, plateAlt: p.alt };
          })(),
        },
      ],
    },
    {
      id: "interior",
      label: "Interior",
      cards: [
        {
          title: "Residential",
          href: "/karya?kategori=Interior",
          desc: "Calm living spaces shaped through room zoning, custom joinery, acoustic comfort, and warm layered lighting.",
          ...(() => {
            const p = pickPlate("loft-atrium", 0);
            return { plateUrl: p.url, plateAlt: p.alt };
          })(),
        },
        {
          title: "Commercial",
          href: "/karya?kategori=Interior",
          desc: "Offices, studios, and retail interiors engineered around daily workflow, acoustic partitions, custom fixtures, and tactile finishes.",
          ...(() => {
            const p = pickPlate("kantor-lumen", 0);
            return { plateUrl: p.url, plateAlt: p.alt };
          })(),
        },
        {
          title: "Hospitality",
          href: "/karya?kategori=Interior",
          desc: "Restaurants, cafés, and boutique stays choreographed through seating rhythm, bar millwork, service flow, and atmospheric lighting.",
          ...(() => {
            const p = pickPlate("kafe-senja", 0);
            return { plateUrl: p.url, plateAlt: p.alt };
          })(),
        },
      ],
    },
  ];

  return (
    <main>
      <HeroSlider projects={featuredProjects} />

      {/* Studio Intro & Principles */}
      <SectionFrame>
        <div className={styles.introGrid}>
          <Reveal className={styles.introHeadingCol}>
            <h2 className={`display text-balance ${styles.introHeading}`}>
              <em>Architecture tuned to natural light,</em> honest materials,
              and quiet space.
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

      <SectionEyebrow num="01" label="Disciplines" />

      <DisciplinesSection disciplines={disciplines} />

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
