"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Chevron } from "@/components/chevron";
import {
  PHASE_OPTIONS,
  PricingBlueprint3D,
  type BlueprintPhase,
} from "@/components/pricing-blueprint-3d";
import { contact } from "@/lib/mock-data";
import styles from "./pricing-simulator.module.css";

export type Tier = {
  id: string;
  range: string;
  min: number;
  max: number | null;
  rate: number;
};

export const PRICING_TIERS: Tier[] = [
  { id: "t1", range: "0 – 50 m²", min: 0, max: 50, rate: 500_000 },
  { id: "t2", range: "51 – 250 m²", min: 50, max: 250, rate: 400_000 },
  { id: "t3", range: "251 – 500 m²", min: 250, max: 500, rate: 300_000 },
  { id: "t4", range: "501 – 1,000 m²", min: 500, max: 1000, rate: 250_000 },
  { id: "t5", range: "+1,000 m²", min: 1000, max: null, rate: 200_000 },
];

const RULER_MIN = 20;
const RULER_MAX = 1500;
const RULER_MARKS = [50, 250, 500, 1000, 1500];
const RULER_TICKS = Array.from({ length: 30 }, (_, i) => (i + 1) * 50);
const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

function calculateFromArea(rawArea: number) {
  const area = Math.max(0, Math.round(rawArea));
  const matched =
    PRICING_TIERS.find((tier) => tier.max === null || area <= tier.max) ??
    PRICING_TIERS[PRICING_TIERS.length - 1];
  const rate = area > 0 ? matched.rate : 0;
  const total = area * rate;

  return { area, rate, total };
}

function formatNum(value: number) {
  return new Intl.NumberFormat("en-US").format(Math.round(value));
}

function formatIDR(amount: number) {
  return `IDR ${formatNum(amount)}`;
}

function toPct(val: number) {
  const clamped = Math.max(RULER_MIN, Math.min(RULER_MAX, val));
  return ((clamped - RULER_MIN) / (RULER_MAX - RULER_MIN)) * 100;
}

type ScheduleKey = "30-40-30" | "25x4" | "50-50";

type MilestoneItem = {
  num: string;
  title: string;
  pct: number;
  amount: number;
  phase: BlueprintPhase;
};

export function PricingSimulator() {
  const [areaInput, setAreaInput] = useState<number>(200);
  const [schedule, setSchedule] = useState<ScheduleKey>("30-40-30");
  const [phase, setPhase] = useState<BlueprintPhase>("full");

  const calc = useMemo(() => calculateFromArea(areaInput), [areaInput]);
  const needlePct = useMemo(() => toPct(areaInput), [areaInput]);

  const milestones: MilestoneItem[] = useMemo(() => {
    if (schedule === "25x4") {
      return [
        { num: "01", title: "Booking & Brief", pct: 25, amount: calc.total * 0.25, phase: "site" },
        { num: "02", title: "Concept & Massing", pct: 25, amount: calc.total * 0.25, phase: "massing" },
        { num: "03", title: "Technical Detailing", pct: 25, amount: calc.total * 0.25, phase: "technical" },
        { num: "04", title: "Final Handover", pct: 25, amount: calc.total * 0.25, phase: "full" },
      ];
    }
    if (schedule === "50-50") {
      return [
        { num: "01", title: "Initiation & Concept", pct: 50, amount: calc.total * 0.5, phase: "massing" },
        { num: "02", title: "Detailing & Handover", pct: 50, amount: calc.total * 0.5, phase: "technical" },
      ];
    }
    return [
      { num: "01", title: "Booking & Brief", pct: 30, amount: calc.total * 0.3, phase: "site" },
      { num: "02", title: "Concept & 3D Design", pct: 40, amount: calc.total * 0.4, phase: "full" },
      { num: "03", title: "Technical Drawings", pct: 30, amount: calc.total * 0.3, phase: "technical" },
    ];
  }, [schedule, calc.total]);

  const waHref = useMemo(() => {
    const digits = contact.whatsapp.replace(/\D/g, "");
    const lines = [
      "Hello Rhythm Atelier, I would like to discuss a project estimate:",
      `- Floor Area: ${formatNum(calc.area)} m²`,
      `- Estimated Fee: ${formatIDR(calc.total)}`,
      `- Payment Schedule: ${schedule}`,
    ];
    return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join("\n"))}`;
  }, [calc.area, calc.total, schedule]);

  return (
    <div className={styles.container}>
      {/* Single Full-Viewport Estimator Box */}
      <div className={styles.heroBox}>
        {/* Top Bar: Pricing (left) + Site / Massing / 3D / Drawing (right) */}
        <div className={styles.topBar}>
          <h1 className={`display ${styles.title}`}>Pricing</h1>

          <div
            role="group"
            aria-label="Blueprint drawing phase"
            className={styles.phaseTabs}
          >
            {PHASE_OPTIONS.map((opt) => {
              const active = phase === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPhase(opt.key)}
                  className={`label ${styles.phaseBtn} ${
                    active ? styles.phaseBtnActive : ""
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: Interactive 3D Stage */}
        <div className={styles.stageWrap}>
          <PricingBlueprint3D
            area={calc.area}
            phase={phase}
            showPhaseTabs={false}
          />
        </div>

        {/* Bottom: Slider on top, Area / Rate / Estimated Fee below */}
        <div className={styles.bottomArea}>
          <div className={styles.rulerSection}>
            <div className={styles.rulerTrackWrap}>
              <div aria-hidden className={styles.rulerTicks}>
                {RULER_TICKS.map((tick) => {
                  const pct = toPct(tick);
                  const isMajor = RULER_MARKS.includes(tick);
                  return (
                    <span
                      key={tick}
                      className={`${styles.tick} ${isMajor ? styles.tickMajor : ""}`}
                      style={{ left: `${pct}%` }}
                    />
                  );
                })}
              </div>

              <div
                aria-hidden
                className={styles.rulerFill}
                style={{ width: `${needlePct}%` }}
              />

              <div
                aria-hidden
                className={styles.playhead}
                style={{ left: `${needlePct}%` }}
              >
                <span className={styles.playheadCap} />
              </div>

              <input
                aria-label="Adjust floor area"
                type="range"
                min={RULER_MIN}
                max={RULER_MAX}
                step={10}
                value={Math.min(RULER_MAX, Math.max(RULER_MIN, areaInput))}
                onChange={(e) => setAreaInput(Number(e.target.value))}
                className={styles.rulerInput}
              />
            </div>

            <div className={styles.rulerMarkers}>
              {RULER_MARKS.map((mark) => {
                const pct = toPct(mark);
                const isNear = Math.abs(calc.area - mark) < 15;
                return (
                  <button
                    key={mark}
                    type="button"
                    onClick={() => setAreaInput(mark)}
                    style={{ left: `${pct}%` }}
                    className={`tnum ${styles.markerBtn} ${
                      isNear ? styles.markerBtnActive : ""
                    } ${mark === 50 ? styles.markerBtnStart : ""} ${
                      mark === 1500 ? styles.markerBtnEnd : ""
                    }`}
                  >
                    {formatNum(mark)}
                    <span className={styles.markerUnit}> m²</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.readoutGrid}>
            <div className={styles.readoutCell}>
              <label htmlFor="area-input" className={`label ${styles.readoutLabel}`}>
                Area
              </label>
              <div className={styles.areaInputRow}>
                <input
                  id="area-input"
                  type="number"
                  min={10}
                  max={5000}
                  step={10}
                  value={areaInput}
                  onChange={(e) =>
                    setAreaInput(
                      Math.max(0, Math.min(5000, Number(e.target.value) || 0))
                    )
                  }
                  className={`display tnum ${styles.areaInput}`}
                />
                <span className={`display ${styles.areaUnit}`}>m²</span>
              </div>
            </div>

            <div className={styles.readoutCell}>
              <span className={`label ${styles.readoutLabel}`}>Rate / m²</span>
              <p className={`display tnum ${styles.rateValue}`}>
                {calc.rate > 0 ? formatIDR(calc.rate) : "—"}
              </p>
            </div>

            <div className={styles.readoutCell}>
              <span className={`label ${styles.readoutLabelAccent}`}>
                Estimated Fee
              </span>
              <p className={`display tnum ${styles.totalValue}`}>
                {formatIDR(calc.total)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Payment Schedule Row */}
      <div className={styles.scheduleRow}>
        <span className={`label ${styles.scheduleLabel}`}>Schedule</span>

        <div
          role="group"
          aria-label="Payment split"
          className={styles.scheduleTabs}
        >
          {(
            [
              ["30-40-30", "30 / 40 / 30"],
              ["25x4", "25 × 4"],
              ["50-50", "50 / 50"],
            ] as const
          ).map(([key, label]) => {
            const active = schedule === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setSchedule(key)}
                className={`tnum label ${styles.scheduleTab} ${
                  active ? styles.scheduleTabActive : ""
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={schedule}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.22, ease: EXPO }}
          className={`${styles.milestoneGrid} ${
            milestones.length === 4
              ? styles.cols4
              : milestones.length === 2
                ? styles.cols2
                : styles.cols3
          }`}
        >
          {milestones.map((m) => {
            const isPhaseActive = phase === m.phase;
            return (
              <button
                key={m.num}
                type="button"
                onMouseEnter={() => setPhase(m.phase)}
                onClick={() => setPhase(m.phase)}
                className={`${styles.milestoneCell} ${
                  isPhaseActive ? styles.milestoneCellActive : ""
                }`}
              >
                <div className={styles.milestoneTop}>
                  <span className={`tnum label ${styles.milestoneNum}`}>
                    {m.num}
                  </span>
                  <span className={`tnum label ${styles.milestonePct}`}>
                    {m.pct}%
                  </span>
                </div>

                <div>
                  <h2 className={`display ${styles.milestoneTitle}`}>
                    {m.title}
                  </h2>
                  <p className={`display tnum ${styles.milestoneAmount}`}>
                    {formatIDR(m.amount)}
                  </p>
                </div>
              </button>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Single Closing Action Bar */}
      <div className={styles.closingBar}>
        <p className={styles.closingNote}>Rates adjust by location.</p>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.ctaBtn}
        >
          <span>Discuss on WhatsApp</span>
          <Chevron />
        </a>
      </div>
    </div>
  );
}
