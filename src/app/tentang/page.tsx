import type { Metadata } from "next";
import Image from "next/image";
import { Parallax } from "@/components/parallax";
import { CtaBand } from "@/components/cta-band";
import { Reveal } from "@/components/reveal";
import { SectionEyebrow } from "@/components/section-eyebrow";
import { SectionFrame } from "@/components/section-frame";
import { about, featuredProject } from "@/lib/mock-data";
import styles from "./tentang.module.css";

export const metadata: Metadata = {
  title: "About",
  description: about.profile,
};

export default function TentangPage() {
  return (
    <main>
      <SectionFrame>
        <div className={styles.heroWrap}>
          <Reveal>
            <p className={`display ${styles.lead}`}>
              <em>Rhythm Atelier</em> is an architecture and interior studio
              crafting <em>residences, commercial spaces, and interiors.</em> We
              believe enduring buildings feel calm, honest in their materials,
              and close to the lives within them.
            </p>
          </Reveal>
        </div>

        {featuredProject && (
          <div className={styles.heroImageWrap}>
            <Reveal delay={0.08} y={16} className={styles.heroImageReveal}>
              <Parallax>
                <Image
                  src={featuredProject.images[1].url}
                  alt={featuredProject.images[1].alt}
                  fill
                  priority
                  sizes="(min-width: 1360px) 1360px, 100vw"
                  className={styles.heroImage}
                />
              </Parallax>
            </Reveal>
          </div>
        )}
      </SectionFrame>

      <SectionEyebrow num="01" label="Philosophy" />

      <SectionFrame>
        <div className={styles.philosophySection}>
          <Reveal>
            <h2 className={`display ${styles.sectionHeading}`}>
              How <em>we work</em>
            </h2>
          </Reveal>
          <ol className={styles.philosophyList}>
            {about.philosophy.map((f, i) => (
              <li key={f.title} className={styles.philosophyRow}>
                <Reveal delay={i * 0.08} className={styles.philosophyIndex}>
                  <span className="tnum label">T.0{i + 1}</span>
                </Reveal>
                <Reveal delay={i * 0.08 + 0.03} className={styles.philosophyTitle}>
                  <h3 className={`display ${styles.philosophyTitleText}`}>
                    {f.title}
                  </h3>
                </Reveal>
                <Reveal delay={i * 0.08 + 0.06} className={styles.philosophyText}>
                  <p>{f.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </SectionFrame>

      <SectionEyebrow num="02" label="People" />

      <SectionFrame>
        <div className={styles.teamSection}>
          <Reveal>
            <h2 className={`display ${styles.sectionHeading}`}>
              The <em>team</em>
            </h2>
          </Reveal>
          <ul className={styles.teamList}>
            {about.team.map((m, i) => (
              <li key={m.name} className={styles.teamItem}>
                <Reveal delay={i * 0.06} className={styles.teamRow}>
                  <span className={`display ${styles.teamName}`}>{m.name}</span>
                  <span className={styles.teamRole}>{m.role}</span>
                </Reveal>
              </li>
            ))}
          </ul>
          <Reveal delay={0.18}>
            <p className={styles.teamNote}>
              Team names above are placeholders. Replace them with your actual
              studio roster.
            </p>
          </Reveal>
        </div>
      </SectionFrame>

      <SectionEyebrow num="03" label="Collaborate" variant="cobalt" />

      <CtaBand heading="Let's start with a conversation." />

      <SectionEyebrow variant="cobalt" />
    </main>
  );
}
