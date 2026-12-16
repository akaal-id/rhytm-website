"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { Reveal } from "@/components/reveal";
import { SectionFrame } from "@/components/section-frame";
import styles from "./process-section.module.css";

const steps = [
  {
    num: "01",
    file: "01-brief-and-site",
    badge: "BRIEF",
    title: "Brief & Site",
    description:
      "Understanding your daily needs, site topography, solar orientation, and budget parameters before a single line is drawn.",
    deliverables: ["Site & sun study", "Spatial brief", "Budget alignment"],
  },
  {
    num: "02",
    file: "02-spatial-rhythm",
    badge: "CONCEPT",
    title: "Concept & Spatial Rhythm",
    description:
      "Translating the brief into 3D massing, circulation flow, and natural light studies until every room feels calm and generous.",
    deliverables: ["Schematic plans", "3D massing study", "Material palette"],
  },
  {
    num: "03",
    file: "03-technical-detailing",
    badge: "DED",
    title: "Technical Detailing",
    description:
      "Resolving structural junctions, bespoke joinery, lighting, and honest material schedules ready for tender and construction.",
    deliverables: ["Construction drawings", "Finish schedule", "Joinery details"],
  },
  {
    num: "04",
    file: "04-site-stewardship",
    badge: "SITE",
    title: "Site Stewardship",
    description:
      "Periodic site visits, contractor coordination, and material mockups so the finished space stays true to design intent.",
    deliverables: ["Site inspections", "Mockup reviews", "Handover walk"],
  },
];

const ASCII_WAVE = [
  "                      .:-=+*######*=-:.                    ",
  "                 .:-=++**############**++=-:.              ",
  "            .:-=++==---::::::::::::::::---==++=-:.         ",
  "       .:-++==--::..   ..::--======--::..   ..::--==++-:   ",
  "   .:=+=-::..    .:-=+*################*+=-:.    ..::-=+=. ",
  ".-+=-:.     .:-=+*##########################*+=-:.     .:-+",
];

function PeekSilhouette({ index }: { index: number }) {
  if (index === 0) {
    // Document silhouette
    return (
      <div className="relative h-40 w-32 border border-white/15 bg-white/[0.015] p-4 transition-colors group-hover:border-white/30">
        <div className="h-1.5 w-8 bg-white/15" />
        <div className="mt-4 space-y-2">
          <div className="h-1 w-full bg-white/10" />
          <div className="h-1 w-4/5 bg-white/10" />
          <div className="h-1 w-3/5 bg-white/10" />
        </div>
        <div className="mt-6 h-10 border border-white/10" />
      </div>
    );
  }
  if (index === 1) {
    // Isometric volume silhouette
    return (
      <div className="flex h-40 w-32 items-center justify-center border border-white/15 bg-white/[0.015] transition-colors group-hover:border-white/30">
        <svg viewBox="0 0 100 100" className="size-20 text-white/25" fill="none" stroke="currentColor" strokeWidth="1.2">
          <polygon points="50,16 84,34 50,52 16,34" />
          <polygon points="16,34 50,52 50,84 16,66" />
          <polygon points="84,34 50,52 50,84 84,66" />
        </svg>
      </div>
    );
  }
  if (index === 2) {
    // CAD section silhouette
    return (
      <div className="flex h-40 w-32 items-center justify-center border border-white/15 bg-white/[0.015] transition-colors group-hover:border-white/30">
        <svg viewBox="0 0 100 100" className="size-20 text-white/25" fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M12 75h76M24 75V35l52-14v54M42 75V48h18v27" />
        </svg>
      </div>
    );
  }
  // Site checklist silhouette
  return (
    <div className="flex h-40 w-32 flex-col justify-center gap-3 border border-white/15 bg-white/[0.015] p-4 transition-colors group-hover:border-white/30">
      <div className="flex items-center gap-2">
        <span className="size-2 border border-white/25" />
        <span className="h-1 flex-1 bg-white/15" />
      </div>
      <div className="flex items-center gap-2">
        <span className="size-2 border border-white/25" />
        <span className="h-1 flex-1 bg-white/15" />
      </div>
      <div className="flex items-center gap-2">
        <span className="size-2 border border-white/25" />
        <span className="h-1 w-2/3 bg-white/15" />
      </div>
    </div>
  );
}

function StageGraphic({ index }: { index: number }) {
  // 01: Project Brief & Site Document + contained cobalt ASCII wave behind pill
  if (index === 0) {
    return (
      <div className="relative flex h-[230px] w-full flex-col items-center justify-center overflow-hidden">
        <pre
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-2 overflow-hidden text-center font-mono text-[10px] leading-[1.35] text-cobalt/75 select-none"
          style={{
            maskImage:
              "radial-gradient(ellipse 75% 85% at 50% 60%, black 35%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 75% 85% at 50% 60%, black 35%, transparent 100%)",
          }}
        >
          {ASCII_WAVE.join("\n")}
        </pre>

        <div className="relative z-10 w-44 rounded-[2px] bg-[#e6e8e5] p-5 text-ink shadow-[0_24px_48px_-14px_rgb(0_0_0/0.7)]">
          <span
            aria-hidden
            className="absolute top-0 right-0 border-t-[18px] border-l-[18px] border-t-ink border-l-black/15"
          />
          <div className="flex items-center justify-between">
            <span className="h-1.5 w-10 bg-ink/25" />
            <span className="font-mono text-[9px] text-ink/40">01</span>
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-1.5 w-full bg-ink/15" />
            <div className="h-1.5 w-5/6 bg-ink/15" />
            <div className="h-1.5 w-3/4 bg-ink/15" />
          </div>
          <div className="mt-4 flex items-center gap-2 border border-ink/15 bg-black/[0.03] p-2">
            <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-cobalt" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            </svg>
            <div className="flex-1 space-y-1">
              <div className="h-1 w-full bg-ink/20" />
              <div className="h-1 w-2/3 bg-ink/15" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="h-1.5 w-8 bg-ink/20" />
            <span className="bg-cobalt px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-white">
              BRIEF
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 02: Isometric Spatial Rhythm & Daylight Rays
  if (index === 1) {
    return (
      <div className="relative flex h-[230px] w-full items-center justify-center">
        <svg
          viewBox="0 0 280 190"
          className="h-48 w-72"
          fill="none"
          aria-hidden
        >
          {/* Subtle architectural ground grid */}
          <path
            d="M40 130 L140 80 L240 130 L140 180 Z"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
          />
          <path
            d="M90 155 L190 105 M90 105 L190 155"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="1"
          />

          {/* Stepped main architectural volume */}
          <polygon
            points="92,98 148,70 196,94 140,122"
            fill="rgba(255,255,255,0.08)"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="1.2"
          />
          <polygon
            points="92,98 140,122 140,152 92,128"
            fill="rgba(255,255,255,0.03)"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.2"
          />
          <polygon
            points="196,94 140,122 140,152 196,124"
            fill="rgba(30,60,255,0.18)"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="1.2"
          />

          {/* Cantilevered upper roof plane */}
          <polygon
            points="78,70 144,36 210,69 144,103"
            fill="rgba(255,255,255,0.12)"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="1.4"
          />

          {/* Solar / daylight ray vectors in cobalt */}
          <circle cx="228" cy="30" r="5" fill="#1e3cff" />
          <path
            d="M220 35 L168 68 M224 41 L182 88 M212 31 L142 62"
            stroke="#1e3cff"
            strokeWidth="1.4"
            strokeDasharray="3 3"
          />
        </svg>
      </div>
    );
  }

  // 03: Technical Detailing CAD Section & Dimension Callouts
  if (index === 2) {
    return (
      <div className="relative flex h-[230px] w-full items-center justify-center">
        <div className="w-72 border border-white/15 bg-white/[0.02] p-4">
          <div className="mb-3 flex items-center justify-between font-mono text-[10px] text-white/45">
            <span>SEC · A-01</span>
            <span className="text-cobalt">SCALE 1:20</span>
          </div>
          <svg viewBox="0 0 240 125" className="h-28 w-full" fill="none" aria-hidden>
            {/* Reference grid */}
            <path
              d="M0 30h240M0 60h240M0 90h240M60 0v125M120 0v125M180 0v125"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />
            {/* Architectural section profile */}
            <path
              d="M20 102h200M42 102V44l138-22v80"
              stroke="rgba(255,255,255,0.75)"
              strokeWidth="1.5"
            />
            <path
              d="M34 45l154-24"
              stroke="rgba(255,255,255,0.95)"
              strokeWidth="2.5"
            />
            {/* Interior partition & glazing */}
            <path d="M96 102V54h44v48" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />
            {/* Cobalt structural junction callout */}
            <circle cx="180" cy="22" r="10" stroke="#1e3cff" strokeWidth="1.5" fill="rgba(30,60,255,0.18)" />
            <path d="M180 12v20M170 22h20" stroke="#1e3cff" strokeWidth="1" />
            {/* Dimension line */}
            <path d="M42 114h138M42 110v8M180 110v8" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
          </svg>
          <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-white/50">
            <span>TIMBER + CONCRETE</span>
            <span>3,400 MM</span>
          </div>
        </div>
      </div>
    );
  }

  // 04: Site Stewardship Inspection & Handover Card
  return (
    <div className="relative flex h-[230px] w-full items-center justify-center">
      <div className="w-72 border border-white/15 bg-white/[0.025] p-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <span className="font-mono text-[10px] tracking-wider text-white/50 uppercase">
            Site Log · Final QA
          </span>
          <span className="bg-cobalt px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
            PASS
          </span>
        </div>

        <ul className="mt-4 space-y-3 text-xs">
          {[
            ["Structural tolerance", "Verified"],
            ["Timber joinery fit", "Verified"],
            ["Daylight & glare", "Calibrated"],
          ].map(([label, state]) => (
            <li key={label} className="flex items-center justify-between">
              <span className="flex items-center gap-2.5 text-white/80">
                <span className="size-1.5 bg-cobalt" />
                {label}
              </span>
              <span className="font-mono text-[10px] text-white/45">
                {state}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-5 border-t border-white/10 pt-3">
          <div className="h-1 w-full bg-white/10">
            <div className="h-full w-full bg-cobalt" />
          </div>
        </div>
      </div>
    </div>
  );
}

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
            <span className={styles.headlineLead}>
              From first conversation to finished space.{" "}
            </span>
            <span className={styles.headlineMuted}>
              Four measured stages guide your project from site study and
              spatial rhythm to technical drawings and handover.
            </span>
          </h2>
        </Reveal>

        <Reveal delay={0.08}>
          <Link href="/kontak" className={styles.ctaLink}>
            Start a discussion →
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
                  className={
                    isSelected ? styles.tabNumActive : styles.tabNum
                  }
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
            ← {steps[prevIdx].num} · {steps[prevIdx].title}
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
            {steps[nextIdx].num} · {steps[nextIdx].title} →
          </span>
        </button>
      </div>
    </SectionFrame>
  );
}
