import { Suspense } from "react";
import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { Gallery } from "@/components/gallery";
import { PageTitle } from "@/components/page-title";
import { Reveal } from "@/components/reveal";
import { SectionEyebrow } from "@/components/section-eyebrow";
import { SectionFrame } from "@/components/section-frame";
import { categories, projects } from "@/lib/mock-data";
import styles from "./karya.module.css";

export const metadata: Metadata = {
  title: "Work",
  description: "Residences, commercial spaces, and interiors by Rhythm Atelier.",
};

export default function KaryaPage() {
  return (
    <main>
      <SectionFrame>
        <div className={styles.headerBlock}>
          <PageTitle>
            Selected <em>work</em>
          </PageTitle>
          <Reveal delay={0.08}>
            <p className={styles.intro}>
              Residences, commercial spaces, and interiors. Each project carries
              a takt number, ordered from most recent.
            </p>
          </Reveal>
        </div>
      </SectionFrame>

      <SectionEyebrow num="01" label="Projects" />

      <SectionFrame>
        <Suspense>
          <Gallery projects={projects} categories={categories} />
        </Suspense>
      </SectionFrame>

      <SectionEyebrow num="02" label="Collaborate" variant="cobalt" />

      <CtaBand />

      <SectionEyebrow variant="cobalt" />
    </main>
  );
}
