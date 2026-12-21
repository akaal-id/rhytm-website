"use client";

import { AnimatePresence, motion, type MotionValue, type Variants } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { CircleCursor, ROTATE } from "@/components/circle-cursor";
import { useLenis } from "@/components/lenis-provider";
import { LogoMotion } from "@/components/logo-motion";
import { PrincipleArt } from "@/components/principle-art";
import styles from "./about-stage.module.css";
import { Chevron } from "@/components/chevron";

export type Principle = {
  title: string;
  text: string;
  lead: string;
  body: string;
};

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

type Flow = { dir: number; delay: number };

// Whole block drifts with the scroll direction; its parts wipe in left to right.
const detailV: Variants = {
  initial: ({ dir }: Flow) => ({ y: 32 * dir, opacity: 1 }),
  enter: ({ delay }: Flow) => ({
    y: 0,
    transition: { y: { duration: 0.9, ease: EASE_OUT }, delayChildren: delay, staggerChildren: 0.08 },
  }),
  exit: ({ dir }: Flow) => ({
    y: -32 * dir,
    opacity: 0,
    transition: { duration: 0.38, ease: EASE_IN_OUT },
  }),
};
const groupV: Variants = { enter: { transition: { staggerChildren: 0.07 } } };
const wipeV: Variants = {
  initial: { clipPath: "inset(0 100% 0 0)" },
  enter: { clipPath: "inset(0 -1rem -0.5rem 0)", transition: { duration: 0.9, ease: EASE_OUT } },
};

const aboutLabel = (el: Element) => {
  const kind = el.closest("[data-cursor]")?.getAttribute("data-cursor");
  return kind === "rotate" ? ROTATE : kind ? kind[0].toUpperCase() + kind.slice(1) : null;
};

const SCROLL_KEYS = new Set([" ", "PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown"]);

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
  const lenis = useLenis();
  const [active, setActive] = useState<number | null>(null);
  // Last opened principle, kept so the panel keeps its content while closing
  const [shown, setShown] = useState(0);
  // Bumped on every change so reopening the same principle replays its entrance
  const [ver, setVer] = useState(0);
  const [flow, setFlow] = useState<Flow>({ dir: 1, delay: 0.5 });
  const metricRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const returnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const shownRef = useRef(0);
  shownRef.current = shown;
  const open = active !== null;
  const n = principles.length;

  function show(i: number, dir: number) {
    // The old block's exit (0.38s) runs first; a first open also waits out the slide
    setFlow({ dir, delay: active === null ? 0.2 : 0.05 });
    setShown(i);
    setActive(i);
    setVer((v) => v + 1);
  }

  // While open, the whole metrics column is one "close" target (see rightCol)
  function choose(i: number) {
    if (active === null) show(i, 1);
  }

  // Wheel, swipe or arrow keys step through the principles, looping 3 → 1.
  const step = (dir: number) => active !== null && show((active + dir + n) % n, dir);
  const stepRef = useRef(step);
  stepRef.current = step;
  useEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;
    let lastEvent = 0;
    let lastStep = 0;
    let touchY = 0;
    const go = (dir: number) => {
      const now = performance.now();
      if (now - lastStep < 900) return;
      lastStep = now;
      stepRef.current(dir);
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 4) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      // Let tall copy scroll first on short screens
      const box = (e.target as HTMLElement).closest<HTMLElement>(`.${styles.detail}`);
      if (box && (dir > 0 ? box.scrollTop + box.clientHeight < box.scrollHeight - 1 : box.scrollTop > 0)) return;
      e.preventDefault();
      const now = performance.now();
      // One trackpad flick fires a long burst of events: only its start counts
      const fresh = now - lastEvent > 200;
      lastEvent = now;
      if (fresh) go(dir);
    };
    const onTouchStart = (e: TouchEvent) => void (touchY = e.touches[0].clientY);
    const onTouchEnd = (e: TouchEvent) => {
      const dy = touchY - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 50) go(dy > 0 ? 1 : -1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "PageDown") go(1);
      else if (e.key === "ArrowUp" || e.key === "PageUp") go(-1);
    };
    panel.addEventListener("wheel", onWheel, { passive: false });
    panel.addEventListener("touchstart", onTouchStart, { passive: true });
    panel.addEventListener("touchend", onTouchEnd);
    addEventListener("keydown", onKey);
    return () => {
      panel.removeEventListener("wheel", onWheel);
      panel.removeEventListener("touchstart", onTouchStart);
      panel.removeEventListener("touchend", onTouchEnd);
      removeEventListener("keydown", onKey);
    };
  }, [open]);

  // While a principle is open the page is pinned here: no scrolling on until Return.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    lenis?.stop();
    root.style.overflow = "hidden";
    root.dataset.detail = "on";
    returnRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      else if (SCROLL_KEYS.has(e.key) && !(e.target as HTMLElement).closest("button, a, input, textarea"))
        e.preventDefault();
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      lenis?.start();
      root.style.overflow = "";
      delete root.dataset.detail;
      metricRefs.current[shownRef.current]?.focus({ preventScroll: true });
    };
  }, [open, lenis]);

  const item = principles[shown];

  return (
    <div className={`${styles.stage} ${open ? styles.open : ""}`}>
      <CircleCursor active={contentIn} labelFor={aboutLabel} />
      <div className={styles.slider}>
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
          inert={!contentIn || open}
        >
          {/* Animated logo mark, parked in the panel's top corner */}
          <div className={styles.model} data-cursor="rotate">
            <LogoMotion />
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
          </div>
        </div>

        {/* White sheet only as tall as the metrics; above it the hero shows through */}
        <div
          className={styles.rightCol}
          data-cursor={open ? "close" : undefined}
          onClick={open ? () => setActive(null) : undefined}
        >
          <motion.div style={{ clipPath: whiteClip }} className={styles.white}>
        <ol
          className={`${styles.right} ${metricsIn ? styles.in : ""}`}
          aria-label="Principles"
        >
          {principles.map((p, i) => (
            <li key={p.title} style={{ "--i": i } as React.CSSProperties}>
              <button
                type="button"
                ref={(el) => void (metricRefs.current[i] = el)}
                onClick={() => choose(i)}
                aria-pressed={active === i}
                aria-controls="principle-detail"
                data-cursor={open ? "close" : "detail"}
                tabIndex={metricsIn ? 0 : -1}
                className={styles.metric}
              >
                <span className={`label tnum ${styles.metricNum}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={`display ${styles.metricTitle}`}>{p.title}</span>
                <span className={styles.metricText}>{p.text}</span>
                <span aria-hidden className={styles.metricArrow}>
                  <Chevron />
                </span>
              </button>
            </li>
          ))}
        </ol>
          </motion.div>
        </div>
      </div>
      {/* Ink panel parked off to the right; the slider brings it in */}
      <section
        id="principle-detail"
        aria-label={item?.title}
        ref={panelRef}
        className={styles.panel}
        data-cursor="scroll"
        inert={!open}
      >
        <div className={styles.panelInner}>
          <button
            ref={returnRef}
            type="button"
            data-cursor=""
            onClick={() => setActive(null)}
            className={`label ${styles.return}`}
          >
            <Chevron dir="l" /> Return
          </button>

          <AnimatePresence mode="wait" initial={false} custom={flow}>
            {item && (
              <motion.div
                key={ver}
                custom={flow}
                variants={detailV}
                initial="initial"
                animate="enter"
                exit="exit"
                className={styles.detail}
              >
                <motion.div variants={wipeV} className={styles.art}>
                  <PrincipleArt index={shown} />
                </motion.div>

                <motion.div variants={groupV} className={styles.text}>
                  <motion.p variants={wipeV} className={`label tnum ${styles.kicker}`}>
                    <span className={styles.kickerNum}>
                      {String(shown + 1).padStart(2, "0")}
                    </span>
                    Principle
                  </motion.p>
                  <motion.h3 variants={wipeV} className={`display ${styles.detailTitle}`}>
                    {item.title}
                  </motion.h3>
                  <motion.p variants={wipeV} className={`display ${styles.lead}`}>
                    <em>{item.lead}</em>
                  </motion.p>
                  <motion.p variants={wipeV} className={styles.detailBody}>
                    {item.body}
                  </motion.p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
      </div>

      {/* Accent strokes stay put while the strip slides beneath them */}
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
