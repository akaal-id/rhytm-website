"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { studio, type Project } from "@/lib/mock-data";
import styles from "./hero-slider.module.css";

const BEAT_MS = 6500;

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

export function HeroSlider({ projects }: { projects: Project[] }) {
  const n = projects.length;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback((d: number) => setI((c) => (c + d + n) % n), [n]);
  const running = !paused && !hover;

  useEffect(() => {
    if (
      !running ||
      n < 2 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const t = setTimeout(() => go(1), BEAT_MS);
    return () => clearTimeout(t);
  }, [i, running, n, go]);

  if (n === 0) return null;
  const p = projects[i];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured projects"
      className={`on-photo ${styles.hero}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      {projects.map((s, k) => {
        const isCurrent = k === i;
        const isNext = k === (i + 1) % n;
        if (!isCurrent && !isNext) return null;
        return (
          <div
            key={s.slug}
            aria-hidden={!isCurrent}
            className={`${styles.slide} ${
              isCurrent ? styles.slideActive : styles.slideHidden
            }`}
          >
            <div className={`${styles.slideInner} ${isCurrent ? "settle" : ""}`}>
              <Image
                src={s.coverImageUrl}
                alt={isCurrent ? s.coverAlt : ""}
                fill
                priority={k === 0}
                loading={k === 0 ? undefined : "lazy"}
                sizes="100vw"
                className={styles.slideImage}
              />
            </div>
          </div>
        );
      })}

      <div aria-hidden className={styles.vignette} />

      <div aria-hidden className={styles.railsWrap}>
        <div className={styles.rails} />
      </div>

      <div className={styles.contentWrap}>
        <div className={styles.contentInner}>
          <div className={styles.topRow}>
            <h1 className={`display rise ${styles.brandTitle}`}>
              {studio.name}
            </h1>

            <div className={styles.controls}>
              <p
                className={`tnum ${styles.counter}`}
                aria-live={paused ? "polite" : "off"}
              >
                {String(i + 1).padStart(2, "0")} /{" "}
                {String(n).padStart(2, "0")}
              </p>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous project"
                className={styles.ctrlBtn}
              >
                <Arrow dir="l" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next project"
                className={styles.ctrlBtn}
              >
                <Arrow dir="r" />
              </button>
              <button
                type="button"
                onClick={() => setPaused((v) => !v)}
                aria-label={paused ? "Play slideshow" : "Pause slideshow"}
                aria-pressed={paused}
                className={styles.ctrlBtn}
              >
                <svg
                  viewBox="0 0 24 24"
                  className={styles.ctrlIcon}
                  fill="currentColor"
                  aria-hidden
                >
                  {paused ? (
                    <path d="M8 5v14l11-7z" />
                  ) : (
                    <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
                  )}
                </svg>
              </button>
            </div>
          </div>

          <div className={styles.bottomBar}>
            <div
              key={`meta-${p.slug}`}
              className={`rise ${styles.projectMeta}`}
              style={{ animationDelay: "0.35s" }}
            >
              <p className={styles.projectTitle}>{p.title}</p>

              <span aria-hidden className={styles.metaDivider} />

              <dl className={`tnum ${styles.metaList}`}>
                <div>
                  <dt className={styles.metaLabel}>Location</dt>
                  <dd className={styles.metaValue}>{p.location}</dd>
                </div>
                <div>
                  <dt className={styles.metaLabel}>Year</dt>
                  <dd className={styles.metaValue}>{p.year}</dd>
                </div>
                <div>
                  <dt className={styles.metaLabel}>Area</dt>
                  <dd className={styles.metaValue}>{p.areaSize}</dd>
                </div>
              </dl>
            </div>

            <div className={styles.actions}>
              <Link href="/karya" className={styles.btnPrimary}>
                Explore Works
              </Link>
              <Link href={`/karya/${p.slug}`} className={styles.btnOutline}>
                View Project
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
