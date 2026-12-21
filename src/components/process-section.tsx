"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { Reveal } from "@/components/reveal";
import {
  PeekSilhouette,
  StageGraphic,
} from "@/components/process-illustrations";
import { SectionFrame } from "@/components/section-frame";
import styles from "./process-section.module.css";
import { Chevron } from "@/components/chevron";

const steps = [
  {
    num: "01",
    file: "brief-site",
    title: "Brief & Site",
    description:
      "Understanding your daily needs, site topography, solar orientation, and budget parameters before a single line is drawn.",
    deliverables: ["Site & sun study", "Spatial brief", "Budget alignment"],
  },
  {
    num: "02",
    file: "concept-design",
    title: "Concept & Preliminary Design",
    description:
      "We turn the brief into a clear direction: layout, massing, and light, refined together until it feels right.",
    deliverables: [
      "Design concept",
      "Schematic plans",
      "3D massing",
      "Material moodboard",
    ],
  },
  {
    num: "03",
    file: "detailing",
    title: "Detailing",
    description:
      "Every detail resolved on paper: full working drawings and specifications, revised with you until it is ready to build.",
    deliverables: [
      "Working drawings",
      "Specifications (RKS)",
      "Revision rounds",
    ],
  },
  {
    num: "04",
    file: "budgeting",
    title: "Budgeting",
    description:
      "A clear cost plan (RAB) built from the drawings, so you know what each part costs before construction starts.",
    deliverables: [
      "Cost estimate (RAB)",
      "Bill of quantities",
      "Value options",
    ],
  },
  {
    num: "05",
    file: "monitoring-qc",
    title: "Monitoring & Quality Control",
    description:
      "Regular site visits and quality checks keep construction true to the drawings, all the way to handover.",
    deliverables: [
      "Site visits",
      "QC checklists",
      "Mockup reviews",
      "Handover",
    ],
  },
];

export function ProcessSection() {
  const [active, setActive] = useState(0);
  const current = steps[active];
  const prevIdx = (active - 1 + steps.length) % steps.length;
  const nextIdx = (active + 1) % steps.length;

  return (
    <SectionFrame variant="dark">
      <div className={styles.header}>
        <Reveal>
          <h2 className={`display ${styles.headline}`}>
            <em>From first conversation to finished space.</em> Five measured
            stages take your project from brief and concept to detailed
            drawings, a clear budget, and quality-checked construction.
          </h2>
        </Reveal>

        <Reveal delay={0.08}>
          <Link href="/kontak" className={styles.ctaLink}>
            Start a discussion <Chevron />
          </Link>
        </Reveal>
      </div>

      <div className={styles.tabBar}>
        <div aria-hidden className={styles.windowDots}>
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.dot} />
        </div>

        <div
          role="tablist"
          aria-label="Process stages"
          className={styles.tabList}
        >
          {steps.map((step, idx) => {
            const isSelected = idx === active;
            return (
              <button
                key={step.num}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActive(idx)}
                className={`tnum ${styles.tabBtn} ${
                  isSelected ? styles.tabBtnActive : ""
                }`}
              >
                <span
                  className={isSelected ? styles.tabNumActive : styles.tabNum}
                >
                  {step.num}/
                </span>{" "}
                {step.file}
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.stageGrid}>
        <button
          type="button"
          onClick={() => setActive(prevIdx)}
          aria-label={`Previous stage: ${steps[prevIdx].title}`}
          className={`${styles.peekBtn} ${styles.peekLeft} group`}
        >
          <PeekSilhouette index={prevIdx} />
          <span className={`tnum ${styles.peekLabel}`}>
            <Chevron dir="l" /> {steps[prevIdx].num} · {steps[prevIdx].title}
          </span>
        </button>

        <div role="tabpanel" className={styles.centerPanel}>
          <Reveal className="w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className={styles.motionWrap}
              >
                <StageGraphic index={active} />

                <div className={styles.captionWrap}>
                  <div className={styles.statusPill}>
                    <span className={styles.statusDot} />
                    <span className={`tnum ${styles.statusText}`}>
                      {current.num} · {current.title}
                    </span>
                  </div>

                  <p className={styles.description}>{current.description}</p>

                  <div className={styles.deliverables}>
                    {current.deliverables.map((d) => (
                      <span key={d}>{d}</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </Reveal>
        </div>

        <button
          type="button"
          onClick={() => setActive(nextIdx)}
          aria-label={`Next stage: ${steps[nextIdx].title}`}
          className={`${styles.peekBtn} ${styles.peekRight} group`}
        >
          <PeekSilhouette index={nextIdx} />
          <span className={`tnum ${styles.peekLabel}`}>
            {steps[nextIdx].num} · {steps[nextIdx].title} <Chevron />
          </span>
        </button>
      </div>
    </SectionFrame>
  );
}
