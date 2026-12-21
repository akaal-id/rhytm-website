"use client";

import Image from "next/image";
import { Parallax } from "@/components/parallax";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Reveal } from "@/components/reveal";
import { SectionFrame } from "@/components/section-frame";
import styles from "./disciplines-section.module.css";

export type DisciplineRowData = {
  title: string;
  href: string;
  architecture: string;
  interior: string;
  plates: { url: string; alt: string }[];
  /** Project the plates come from, named in the caption. */
  project: string;
};

const SLIDE_MS = 3500;

export function DisciplinesSection({ rows }: { rows: DisciplineRowData[] }) {
  const [active, setActive] = useState(0);
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  // Rows whose photos have been requested; others stay unmounted until first visit.
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]));
  const count = rows[active]?.plates.length ?? 0;

  const selectRow = (i: number) => {
    if (i === active) return;
    setActive(i);
    setSlide(0);
    setSeen((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
  };

  // Autoplay the active row's photos; restarts on every manual change.
  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setSlide((s) => (s + 1) % count), SLIDE_MS);
    return () => clearTimeout(t);
  }, [active, slide, paused, count]);

  if (rows.length === 0) return null;

  return (
    <SectionFrame innerClassName={styles.frame}>
      <div className={styles.layout}>
        <div className={styles.header}>
          <Reveal>
            <h2 className={`display ${styles.title}`}>
              Spaces <em>we design</em>
            </h2>
          </Reveal>
        </div>

        <div
          className={styles.preview}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <Parallax>
            {rows.map((row, r) =>
              !seen.has(r)
                ? null
                : row.plates.map((p, i) => (
                    <Image
                      key={`${r}-${p.url}`}
                      src={p.url}
                      alt={r === active && i === slide ? p.alt : ""}
                      fill
                      sizes="(min-width: 1024px) 34vw, 100vw"
                      className={`${styles.previewImage} ${
                        r === active && i === slide
                          ? styles.previewImageActive
                          : ""
                      }`}
                    />
                  )),
            )}
          </Parallax>

          {/* Caption ties the plate to the active row */}
          <p key={active} className={styles.caption}>
            <span className="label">{rows[active].title}</span>
            <span className={`display ${styles.captionName}`}>
              {rows[active].project}
            </span>
          </p>

          {count > 1 && (
            <div className={styles.dots}>
              {rows[active].plates.map((p, i) => (
                <button
                  key={`${active}-${i}-${paused}`}
                  type="button"
                  aria-label={`Show photo ${i + 1} of ${count}`}
                  aria-current={i === slide}
                  onClick={() => setSlide(i)}
                  className={styles.dot}
                >
                  <span
                    className={`${styles.dotFill} ${
                      i === slide ? styles.dotFillActive : ""
                    } ${i < slide ? styles.dotFillDone : ""} ${
                      paused ? styles.dotFillPaused : ""
                    }`}
                    style={{ animationDuration: `${SLIDE_MS}ms` }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={styles.index}>
          <div className={`label ${styles.columnHead}`} aria-hidden>
            <span />
            <span>Architecture</span>
            <span>Interior</span>
          </div>

          {rows.map((row, i) => (
            <Link
              key={row.title}
              href={row.href}
              onMouseEnter={() => selectRow(i)}
              onFocus={() => selectRow(i)}
              className={`${styles.row} ${i === active ? styles.rowActive : ""}`}
            >
              <div className={styles.rowTitle}>
                <span className={`label ${styles.rowNum}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className={`display ${styles.rowName}`}>{row.title}</h3>
              </div>
              <p className={styles.rowDesc}>
                <span className={`label ${styles.rowDescLabel}`}>
                  Architecture
                </span>
                {row.architecture}
              </p>
              <p className={styles.rowDesc}>
                <span className={`label ${styles.rowDescLabel}`}>Interior</span>
                {row.interior}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </SectionFrame>
  );
}
