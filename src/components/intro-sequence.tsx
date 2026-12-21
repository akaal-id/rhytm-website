"use client";

import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AboutStage, type Principle } from "@/components/about-stage";
import { HeroSlider } from "@/components/hero-slider";
import { CircleCursor } from "@/components/circle-cursor";
import { Pavilion3D } from "@/components/pavilion-3d";
import { createSnap, useLenis } from "@/components/lenis-provider";
import { onSectionRequest } from "@/lib/section-nav";
import type { Project } from "@/lib/mock-data";
import styles from "./intro-sequence.module.css";

const SKIP_S = 2.6;

// Scroll timeline in screens of scroll; track height = (TOTAL + 1) * 100svh in CSS.
const TOTAL = 9;
const at = (screens: number) => screens / TOTAL;

const TEXT_OUT: [number, number] = [at(0.18), at(0.54)];
const PHOTO_START = at(0.6);
const PHOTO_STEP = at(0.54); // 5 photos + hero reveal share this rhythm
const PHOTO_LEN = at(0.48);
const HERO_IN: [number, number] = [
  PHOTO_START + 5 * PHOTO_STEP,
  PHOTO_START + 5 * PHOTO_STEP + PHOTO_LEN,
];
const ZOOM: [number, number] = [at(3.96), at(5.7)];
const DONE = at(5.82);
const HERO_FULL = at(6); // hero rests here; also the Skip target

// About takeover. Desktop: pink + white together. Mobile: pink, then white.
const ABOUT = {
  desktop: { pink: [at(6.4), at(7.6)], white: [at(6.4), at(7.6)] },
  mobile: { pink: [at(6.4), at(7.2)], white: [at(7.6), at(8.4)] },
} as const;
const CONTENT_IN = at(6.9);

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** Small 16:9 frame size; mirrored to CSS via --frame-w so photos and hero clip agree. */
function frameWidth(vw: number) {
  return vw < 768 ? vw * 0.78 : Math.min(Math.max(vw * 0.34, 256), 544);
}

type Mode = "pending" | "intro" | "skip";

export function IntroSequence({
  projects,
  photos,
  principles,
  staticAbout,
}: {
  projects: Project[];
  photos: { url: string; alt: string }[];
  principles: Principle[];
  /** Plain About section for reduced-motion visitors (no pinned takeover). */
  staticAbout: React.ReactNode;
}) {
  const lenis = useLenis();
  const track = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("pending");
  const [vp, setVp] = useState({ w: 1440, h: 900 });
  const [revealed, setRevealed] = useState(false);
  const [contentIn, setContentIn] = useState(false);
  const [metricsIn, setMetricsIn] = useState(false);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });

  // Plays on every visit; only reduced-motion users go straight to the hero.
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMode(reduce ? "skip" : "intro");
  }, []);

  useEffect(() => {
    const onResize = () => setVp({ w: innerWidth, h: innerHeight });
    onResize();
    addEventListener("resize", onResize);
    return () => removeEventListener("resize", onResize);
  }, []);

  // Full-screen resting states snap: the opening line, the open hero, and the
  // finished About (last pinned frame). The carousel adds its own stops.
  useEffect(() => {
    const el = track.current;
    const snap = lenis && el && mode === "intro" ? createSnap(lenis) : null;
    if (!snap || !el) return;
    const travel = el.offsetHeight - innerHeight;
    [el.offsetTop, heroRestY(el), el.offsetTop + travel].forEach((y) => snap.add(y));
    return () => snap.destroy();
  }, [lenis, mode, vp]);

  // Sidebar "About": glide to the finished About (last pinned frame)
  useEffect(
    () =>
      onSectionRequest((id) => {
        if (id !== "about") return;
        const el = track.current;
        if (mode === "intro" && el) {
          const y = el.offsetTop + el.offsetHeight - innerHeight;
          if (lenis) lenis.scrollTo(y, { duration: 1.6 });
          else scrollTo({ top: y, behavior: "smooth" });
        } else {
          document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
        }
      }),
    [lenis, mode],
  );

  // Tell the header where the hero really starts so it stays transparent there.
  useEffect(() => {
    const root = document.documentElement;
    const el = track.current;
    if (mode !== "intro" || !el) return;
    root.dataset.heroTop = String(heroRestY(el));
    return () => void delete root.dataset.heroTop;
  }, [mode, vp]);

  // Header and footer stay hidden until the hero is fully open.
  const inIntro = mode !== "skip" && !revealed;
  useEffect(() => {
    const root = document.documentElement;
    if (inIntro) root.dataset.intro = "on";
    else delete root.dataset.intro;
    return () => void delete root.dataset.intro;
  }, [inIntro]);

  const mobile = vp.w < 768;
  const about = mobile ? ABOUT.mobile : ABOUT.desktop;
  // Ref so scroll callbacks see the current breakpoint after a resize.
  const aboutRef = useRef(about);
  aboutRef.current = about;

  // Text is triggered at thresholds (and reverses on the way back up).
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (mode !== "intro") return;
    const done = p >= DONE;
    if (done !== revealed) setRevealed(done);
    const cIn = p >= CONTENT_IN;
    if (cIn !== contentIn) setContentIn(cIn);
    const mIn = p >= aboutRef.current.white[1];
    if (mIn !== metricsIn) setMetricsIn(mIn);
  });

  // Visible auto-scroll to the fully opened hero.
  function skip() {
    const el = track.current;
    if (!el) return;
    const end = heroRestY(el);
    if (lenis) {
      lenis.scrollTo(end, {
        duration: SKIP_S,
        easing: easeInOut,
        lock: true,
        force: true,
      });
    } else {
      window.scrollTo({ top: end, behavior: "smooth" });
    }
  }

  // Hero clip: swipe up inside the small frame, then open to full viewport.
  const fw = frameWidth(vp.w);
  const fh = (fw * 9) / 16;
  const ix = Math.max(0, (vp.w - fw) / 2);
  const iy = Math.max(0, (vp.h - fh) / 2);
  // Ref so the transformer always sees the current viewport after a resize.
  const dims = useRef({ ix, iy, h: vp.h });
  dims.current = { ix, iy, h: vp.h };
  const heroClip = useTransform(scrollYProgress, (p) => {
    const { ix, iy, h } = dims.current;
    const r = clamp01((p - HERO_IN[0]) / (HERO_IN[1] - HERO_IN[0]));
    const z = easeInOut(clamp01((p - ZOOM[0]) / (ZOOM[1] - ZOOM[0])));
    const top = h - iy + (2 * iy - h) * r;
    const k = 1 - z;
    return `inset(${top * k}px ${ix * k}px ${iy * k}px ${ix * k}px)`;
  });
  // Backgrounds are scrubbed by scroll.
  const pink = useTransform(scrollYProgress, (p) => {
    const [a, b] = aboutRef.current.pink;
    return clamp01((p - a) / (b - a));
  });
  const whiteClip = useTransform(scrollYProgress, (p) => {
    const [a, b] = aboutRef.current.white;
    const t = easeInOut(clamp01((p - a) / (b - a)));
    return `inset(${(1 - t) * 100}% 0% 0% 0%)`;
  });

  const textY = useTransform(scrollYProgress, TEXT_OUT, ["0%", "-110%"]);
  const cueOpacity = useTransform(scrollYProgress, TEXT_OUT, [1, 0]);
  // Once the accent fades it must stop catching clicks/"Reshape"
  const accentHit = useTransform(cueOpacity, (v) => (v > 0.2 ? "auto" : "none"));
  const accentY = useTransform(scrollYProgress, TEXT_OUT, ["0%", "-30%"]);
  // Hero photos drift up from the zoom-in through the About takeover
  const heroY = useTransform(scrollYProgress, [ZOOM[0], 1], ["8%", "-8%"]);

  const hero = (
    <HeroSlider
      projects={projects}
      revealed={mode === "skip" || revealed}
      exiting={contentIn}
      imageY={mode === "skip" ? undefined : heroY}
    />
  );

  if (mode === "skip")
    return (
      <>
        {hero}
        <div id="about">{staticAbout}</div>
      </>
    );

  return (
    <div
      ref={track}
      className={styles.track}
      style={{ "--frame-w": `${fw}px` } as React.CSSProperties}
    >
      <div className={`${styles.sticky} ${revealed ? "" : styles.noCursor}`}>
        <CircleCursor active={!revealed} labelFor={introLabel} />
        <button
          type="button"
          onClick={skip}
          className={`label ${styles.skip} ${
            revealed ? styles.skipHidden : ""
          }`}
          tabIndex={revealed ? -1 : 0}
        >
          Skip intro
        </button>

        <div className={styles.opening}>
          <motion.div
            style={{ opacity: cueOpacity, y: accentY, pointerEvents: accentHit }}
            className={styles.accent}
          >
            <Pavilion3D tone="brand" cursor={false} className={styles.pavilion} />
          </motion.div>
          <div className={styles.mask}>
            <motion.p style={{ y: textY }} className={`label ${styles.line}`}>
              Let&rsquo;s make the rhythm
            </motion.p>
          </div>
          <motion.span
            aria-hidden
            style={{ opacity: cueOpacity }}
            className={styles.cue}
          />
        </div>

        {photos.slice(0, 5).map((ph, i) => (
          <Plate
            key={ph.url}
            photo={ph}
            progress={scrollYProgress}
            start={PHOTO_START + i * PHOTO_STEP}
            eager={i < 2}
          />
        ))}

        <motion.div style={{ clipPath: heroClip }} className={styles.heroLayer}>
          {hero}
        </motion.div>

        <AboutStage
          pink={pink}
          whiteClip={whiteClip}
          contentIn={contentIn}
          metricsIn={metricsIn}
          principles={principles}
        />
      </div>
    </div>
  );
}

function Plate({
  photo,
  progress,
  start,
  eager,
}: {
  photo: { url: string; alt: string };
  progress: MotionValue<number>;
  start: number;
  eager: boolean;
}) {
  const range = [start, start + PHOTO_LEN];
  const clip = useTransform(progress, range, [
    "inset(100% 0% 0% 0%)",
    "inset(0% 0% 0% 0%)",
  ]);
  // Counter-drift so the image settles while its frame wipes up.
  const y = useTransform(progress, range, ["12%", "0%"]);

  return (
    <motion.div aria-hidden style={{ clipPath: clip }} className={styles.plate}>
      <motion.div style={{ y }} className={styles.plateInner}>
        <Image
          src={photo.url}
          alt=""
          fill
          sizes="(min-width: 768px) 34vw, 78vw"
          loading={eager ? "eager" : "lazy"}
          className={styles.plateImage}
        />
      </motion.div>
    </motion.div>
  );
}

/** Scroll Y where the hero sits fully open (before the About takeover). */
function heroRestY(track: HTMLElement) {
  const travel = track.offsetHeight - innerHeight;
  return track.offsetTop + travel * HERO_FULL;
}

// Over the 3D accent the circle offers "Reshape"; over real controls it steps aside.
const introLabel = (el: Element) =>
  el.closest("[data-reshape]")
    ? "Reshape"
    : el.closest("button, a")
      ? null
      : "Scroll";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
