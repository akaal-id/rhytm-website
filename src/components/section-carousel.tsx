"use client";

import { AnimatePresence, motion, useMotionValue } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Chevron } from "@/components/chevron";
import { createSnap, useLenis } from "@/components/lenis-provider";
import { onSectionRequest } from "@/lib/section-nav";
import styles from "./section-carousel.module.css";

export type CarouselSlide = {
  /** Sidebar target id (see SECTIONS) */
  id: string;
  num: string;
  label: string;
  theme: "light" | "dark";
  node: ReactNode;
};

const DURATION_MS = 10_000;
// Anything the visitor can point at or press holds the timer
const INTERACTIVE = "a, button, input, textarea, select, label, summary, [role='tab'], [role='button']";

/**
 * Full-height stage that cycles through sections. A shared eyebrow carries
 * prev/next chevrons and a loading bar over its divider; slides swap with a
 * wipe while their content stays still. Desktop autoplays; mobile is manual
 * with the eyebrow stuck to the top.
 */
export function SectionCarousel({ slides }: { slides: CarouselSlide[] }) {
  const n = slides.length;
  const [cur, setCur] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [dir, setDir] = useState(1);
  const [auto, setAuto] = useState(false);
  const [inView, setInView] = useState(false);
  const [holding, setHolding] = useState(false);
  const progress = useMotionValue(0);
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();

  function go(d: number) {
    show((cur + d + n) % n, d);
  }

  function show(i: number, d: number) {
    if (i === cur) return;
    setPrev(cur);
    setDir(d);
    setCur(i);
    progress.set(0);
    // Mobile: if the sticky eyebrow is pinned mid-slide, start the new one from its top
    const top = root.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) root.current?.scrollIntoView({ block: "start" });
  }
  const goRef = useRef(go);
  goRef.current = go;

  // Sidebar: bring the carousel on screen and switch to the requested slide
  const jumpRef = useRef((id: string) => {});
  jumpRef.current = (id: string) => {
    const i = slides.findIndex((s) => s.id === id);
    const el = root.current;
    if (i < 0 || !el) return;
    show(i, i > cur ? 1 : -1);
    const y = el.getBoundingClientRect().top + scrollY;
    if (lenis) lenis.scrollTo(y, { duration: 1.4 });
    else scrollTo({ top: y, behavior: "smooth" });
  };
  useEffect(() => onSectionRequest((id) => jumpRef.current(id)), []);

  useEffect(() => {
    const mq = matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    const sync = () => setAuto(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // "In view" = the carousel crosses the middle of the screen, whatever its height
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      rootMargin: "-50% 0px -50% 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Navbar tucks away while the carousel owns the screen (see globals.css)
  useEffect(() => {
    const html = document.documentElement;
    if (inView) html.dataset.carousel = "on";
    else delete html.dataset.carousel;
    return () => void delete html.dataset.carousel;
  }, [inView]);

  // Scrolling settles onto the carousel's top on the way in, and onto the
  // next section's top on the way out (only when stopping near either edge).
  useEffect(() => {
    const el = root.current;
    const snap = lenis && el ? createSnap(lenis) : null;
    if (!snap || !el) return;
    snap.addElement(el, { align: "start" });
    const next = el.nextElementSibling;
    if (next instanceof HTMLElement) snap.addElement(next, { align: "start" });
    return () => snap.destroy();
  }, [lenis]);

  // Fill the bar only while it can be seen and nothing is being pointed at.
  useEffect(() => {
    if (!auto || !inView || holding) return;
    let last = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      const p = progress.get() + (now - last) / DURATION_MS;
      last = now;
      if (p >= 1) goRef.current(1);
      else progress.set(p);
      raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [auto, inView, holding, progress]);

  const slide = slides[cur];
  // Old slide stays underneath (same key, so it keeps its state) until the wipe ends
  const layers = prev === null || prev === cur ? [cur] : [prev, cur];

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="Studio"
      className={`${styles.carousel} ${slide.theme === "dark" ? styles.dark : styles.light}`}
      onPointerOver={(e) => setHolding(!!(e.target as Element).closest(INTERACTIVE))}
      onPointerLeave={() => setHolding(false)}
    >
      <div className={styles.band}>
        <div className={styles.bandInner}>
          <button type="button" aria-label="Previous section" onClick={() => go(-1)} className={styles.nav}>
            <Chevron dir="l" />
          </button>

          <div className={styles.title} aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={cur}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className={styles.row}
              >
                <span className={`tnum label ${styles.num}`}>{slide.num}</span>
                <span aria-hidden className={styles.sep}>
                  /
                </span>
                <span className={`label ${styles.text}`}>{slide.label}</span>
              </motion.p>
            </AnimatePresence>
          </div>

          <button type="button" aria-label="Next section" onClick={() => go(1)} className={styles.nav}>
            <Chevron />
          </button>
        </div>

        {auto && <motion.span aria-hidden style={{ scaleX: progress }} className={styles.bar} />}
      </div>

      <div className={styles.stage}>
        {layers.map((i) => (
          <motion.div
            key={i}
            className={styles.layer}
            inert={i !== cur}
            initial={
              prev === null ? false : { clipPath: dir > 0 ? "inset(0 0% 0 100%)" : "inset(0 100% 0 0%)" }
            }
            animate={{ clipPath: "inset(0 0% 0 0%)" }}
            transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
            onAnimationComplete={i === cur ? () => setPrev(null) : undefined}
          >
            {slides[i].node}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
