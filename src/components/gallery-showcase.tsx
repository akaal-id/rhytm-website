"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { Parallax } from "@/components/parallax";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/mock-data";
import styles from "./gallery-showcase.module.css";

const SLIDE_MS = 5500;

const Arrow = ({ dir }: { dir: "l" | "r" }) => (
  <svg
    viewBox="0 0 24 24"
    className={styles.ctrlIcon}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    aria-hidden
  >
    <path d={dir === "l" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
  </svg>
);

export function GalleryShowcase({ projects }: { projects: Project[] }) {
  const slides = projects.map((p, idx) => {
    const img = p.images[idx % p.images.length] ?? {
      url: p.coverImageUrl,
      alt: p.coverAlt,
    };
    return {
      slug: p.slug,
      title: p.title,
      location: p.location,
      url: img.url,
      alt: img.alt,
    };
  });

  const n = slides.length;
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback((d: number) => setI((c) => (c + d + n) % n), [n]);

  useEffect(() => {
    if (
      hover ||
      n < 2 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const t = setTimeout(() => go(1), SLIDE_MS);
    return () => clearTimeout(t);
  }, [i, hover, n, go]);

  if (n === 0) return null;
  const active = slides[i];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Gallery showcase"
      className={`on-photo ${styles.section}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      {slides.map((s, k) => {
        const isCurrent = k === i;
        const isNext = k === (i + 1) % n;
        if (!isCurrent && !isNext) return null;
        return (
          <div
            key={`${s.slug}-${k}`}
            aria-hidden={!isCurrent}
            className={`${styles.slide} ${
              isCurrent ? styles.slideActive : styles.slideHidden
            }`}
          >
            <div className={`${styles.slideInner} ${isCurrent ? "settle" : ""}`}>
              <Parallax>
                <Image
                  src={s.url}
                  alt={isCurrent ? s.alt : ""}
                  fill
                  loading="lazy"
                  sizes="100vw"
                  className={styles.slideImage}
                />
              </Parallax>
            </div>
          </div>
        );
      })}

      <div aria-hidden className={styles.vignette} />

      <div aria-hidden className={styles.railsWrap}>
        <div className={styles.rails} />
      </div>

      <div className={styles.topBar}>
        <div className={styles.topInner}>
          <h2 className={`display ${styles.heading}`}>Gallery</h2>
          <p className={`tnum ${styles.counter}`}>
            {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </p>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <div className={styles.bottomInner}>
          <div className={styles.bottomRow}>
            <AnimatePresence mode="wait">
              <motion.div
                key={active.slug}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link
                  href={`/karya/${active.slug}`}
                  className={`display ${styles.projectTitle}`}
                >
                  {active.title}
                </Link>
                <p className={styles.projectLocation}>{active.location}</p>
              </motion.div>
            </AnimatePresence>

            <div className={styles.controlsRow}>
              <div className={styles.arrows}>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous image"
                  className={styles.ctrlBtn}
                >
                  <Arrow dir="l" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next image"
                  className={styles.ctrlBtn}
                >
                  <Arrow dir="r" />
                </button>
              </div>

              <Link href="/karya" className={styles.viewBtn}>
                View Gallery
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
