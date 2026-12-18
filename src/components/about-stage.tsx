"use client";

import { motion, type MotionValue } from "framer-motion";
import Link from "next/link";
import { Pavilion3D } from "@/components/pavilion-3d";
import styles from "./about-stage.module.css";

export type Principle = { title: string; text: string };

/**
 * Split About panel that takes over the pinned hero.
 * Backgrounds are scrubbed by scroll (pink/white); text is triggered (contentIn/metricsIn).
 */
export function AboutStage({
  pink,
  whiteClip,
  contentIn,
  metricsIn,
  principles,
}: {
  pink: MotionValue<number>;
  whiteClip: MotionValue<string>;
  contentIn: boolean;
  metricsIn: boolean;
  principles: Principle[];
}) {
  return (
    <div className={styles.stage}>
      <motion.div
        aria-hidden
        style={{ opacity: pink }}
        className={styles.pink}
      />

      <div className={styles.grid}>
        <div
          className={`on-cobalt ${styles.left} ${contentIn ? styles.in : ""} ${
            metricsIn ? styles.covered : ""
          }`}
          inert={!contentIn}
        >
          {/* Same reshaping 3D as the intro, parked in the panel's top corner */}
          <div className={styles.model}>
            <Pavilion3D />
          </div>

          <div className={styles.copy}>
          <h2 className={`display text-balance ${styles.heading}`}>
            <span className={styles.wipe}>
              <em>Architecture tuned to natural light,</em> honest materials,
              and quiet space.
            </span>
          </h2>
          <p className={styles.body}>
            <span className={styles.wipe}>
              Rhythm Atelier is an architecture and interior studio crafting
              residences, commercial spaces, and interiors. We believe enduring
              buildings feel calm, age gracefully, and stay close to the lives
              within them.
            </span>
          </p>
          <p className={styles.linkRow}>
            <span className={styles.wipe}>
              <Link href="/tentang" className={styles.link}>
                About the studio →
              </Link>
            </span>
          </p>
          </div>
        </div>

        {/* White sheet only as tall as the metrics; above it the hero shows through */}
        <div className={styles.rightCol}>
          <motion.div style={{ clipPath: whiteClip }} className={styles.white}>
        <ol
          className={`${styles.right} ${metricsIn ? styles.in : ""}`}
          aria-label="Principles"
        >
          {principles.map((item, i) => (
            <li
              key={item.title}
              className={styles.metric}
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className={`label tnum ${styles.metricNum}`}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className={`display ${styles.metricTitle}`}>{item.title}</h3>
              <p className={styles.metricText}>{item.text}</p>
            </li>
          ))}
        </ol>
          </motion.div>
        </div>
      </div>
      {/* Accent strokes: drawn last so the white sheet never covers them */}
      <motion.div
        aria-hidden
        style={{ opacity: pink }}
        className={styles.railsWrap}
      >
        <div className={styles.rails} />
      </motion.div>

    </div>
  );
}
