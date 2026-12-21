import dynamic from "next/dynamic";
import {
  DisciplinesSection,
  type DisciplineRowData,
} from "@/components/disciplines-section";
import { IntroSequence } from "@/components/intro-sequence";
import { Reveal } from "@/components/reveal";
import { SectionCarousel } from "@/components/section-carousel";
import { SectionEyebrow } from "@/components/section-eyebrow";
import { SectionFrame } from "@/components/section-frame";
import { featuredProjects, getProject, projects } from "@/lib/mock-data";
import styles from "./home.module.css";

const ProcessSection = dynamic(() =>
  import("@/components/process-section").then((m) => m.ProcessSection),
);
const FaqSection = dynamic(() =>
  import("@/components/faq-section").then((m) => m.FaqSection),
);
const CtaSection = dynamic(() =>
  import("@/components/faq-section").then((m) => m.CtaSection),
);

const principles = [
  {
    title: "Space for every purpose",
    text: "We study how you live and work first, then shape each room around it, so every square metre has a clear role.",
    lead: "A plan is a portrait of how you live.",
    body: "Before a single line is drawn, we map your days: where mornings start, where guests gather, what needs storing, and where quiet belongs. Each room is then given a clear purpose and sized to it, so circulation stays short, corners stay useful, and the home works as hard as the people in it.",
  },
  {
    title: "Honest materials",
    text: "Timber, concrete, stone, and glass are left expressive and allowed to weather gracefully over time.",
    lead: "Every material is allowed to be exactly what it is.",
    body: "Timber keeps its grain, concrete keeps its imprint, stone keeps its weight, and glass keeps its clarity. We choose each one for how it performs in a tropical climate and how it ages, so surfaces gather character over the years instead of needing to be hidden, repainted, or replaced.",
  },
  {
    title: "Efficient & useful",
    text: "Knowing exactly what a space needs lets us design with intent, placing every material and cost where it truly matters.",
    lead: "Efficiency is understanding, not reduction.",
    body: "Because we know precisely what a space must do, every element earns its place. Structure, storage, light, and services are resolved together, so nothing is added for show and nothing is missing. The result feels calm and generous, and the budget goes into what you will actually live with.",
  },
];

// Each discipline row slides through one project's photo set.
// Five covers that stack before the hero (the hero's first slide is the sixth).
const introPhotos = projects
  .filter((p) => p.slug !== featuredProjects[0]?.slug)
  .slice(0, 5)
  .map((p) => ({ url: p.coverImageUrl, alt: p.coverAlt }));

// One project per row: its photos and the name shown on the plate caption.
const showcase = (slug: string) => {
  const p = getProject(slug) ?? projects[0];
  return { plates: p.images, project: p.title };
};

export function Home() {
  const disciplines: DisciplineRowData[] = [
    {
      title: "Residential",
      href: "/karya?kategori=Residential",
      architecture:
        "New homes shaped by solar orientation, cross-ventilation, massing, and site contours.",
      interior:
        "Calm rooms through zoning, custom joinery, acoustic comfort, and layered light.",
      ...showcase("rumah-kanopi"),
    },
    {
      title: "Commercial",
      href: "/karya?kategori=Commercial",
      architecture:
        "Workplaces and mixed-use buildings with street presence, clear cores, and durable envelopes.",
      interior:
        "Offices, studios, and retail built around daily workflow, fixtures, and tactile finishes.",
      ...showcase("kantor-lumen"),
    },
    {
      title: "Hospitality",
      href: "/karya",
      architecture:
        "Villas, resorts, and venues planned around arrival sequences and climate-resilient structure.",
      interior:
        "Cafés and boutique stays choreographed through seating rhythm, millwork, and atmosphere.",
      ...showcase("vila-batu"),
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

      <SectionCarousel
        slides={[
          { id: "disciplines", num: "01", label: "Disciplines", theme: "light", node: <DisciplinesSection rows={disciplines} /> },
          { id: "process", num: "02", label: "Process", theme: "dark", node: <ProcessSection /> },
          { id: "questions", num: "03", label: "Questions", theme: "dark", node: <FaqSection /> },
        ]}
      />

      <CtaSection />

      <SectionEyebrow variant="dark" />
    </main>
  );
}
