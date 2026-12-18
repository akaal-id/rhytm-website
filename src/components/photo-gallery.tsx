"use client";

import Image from "next/image";
import { Parallax } from "@/components/parallax";
import { useCallback, useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/reveal";
import styles from "./photo-gallery.module.css";

type Img = { url: string; alt: string };

const layoutClasses = [
  styles.spanWide,
  styles.spanPortrait,
  styles.spanLandscape,
  styles.spanWide,
];

export function PhotoGallery({ images }: { images: Img[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const n = images.length;

  const close = useCallback(() => {
    setOpen(null);
    opener.current?.focus();
  }, []);
  const step = useCallback(
    (d: number) => setOpen((i) => (i === null ? i : (i + d + n) % n)),
    [n]
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close, step]);

  return (
    <>
      <div className={styles.grid} role="list" aria-label="Photo gallery">
        {images.map((img, i) => (
          <Reveal
            key={i}
            delay={(i % 3) * 0.06}
            y={16}
            className={`${styles.itemWrap} ${
              layoutClasses[i % layoutClasses.length]
            }`}
          >
            <button
              role="listitem"
              type="button"
              aria-label={`Open photo ${i + 1} of ${n} fullscreen`}
              onClick={(e) => {
                opener.current = e.currentTarget;
                setOpen(i);
              }}
              className={styles.item}
            >
              <Parallax>
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  sizes={
                    i % 4 === 0 || i % 4 === 3
                      ? "100vw"
                      : "(min-width: 768px) 55vw, 100vw"
                  }
                  className={styles.image}
                />
              </Parallax>
            </button>
          </Reveal>
        ))}
      </div>

      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen gallery"
          className={`on-photo ${styles.lightbox}`}
        >
          <button
            ref={closeBtn}
            type="button"
            onClick={close}
            aria-label="Close"
            className={`on-photo ${styles.ctl} ${styles.ctlClose}`}
          >
            <svg
              viewBox="0 0 24 24"
              className={styles.ctlIcon}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
          {n > 1 && (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous photo"
                className={`on-photo ${styles.ctl} ${styles.ctlPrev}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className={styles.ctlIcon}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next photo"
                className={`on-photo ${styles.ctl} ${styles.ctlNext}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className={styles.ctlIcon}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}
          <div className={styles.stage}>
            <Image
              src={images[open].url}
              alt={images[open].alt}
              fill
              sizes="100vw"
              className={styles.stageImg}
            />
          </div>
          <p aria-live="polite" className={`tnum label ${styles.counter}`}>
            {String(open + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </p>
        </div>
      )}
    </>
  );
}
