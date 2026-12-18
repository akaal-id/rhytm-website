"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { useEffect, useState } from "react";

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Bumps a counter every `ms` so keyed children replay their motion in a loop.
 * Stays at 0 for reduced-motion users (play once, then rest).
 */
function useLoop(ms: number) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setN((v) => v + 1), ms);
    return () => clearInterval(t);
  }, [ms, reduce]);
  return n;
}

const ASCII_WAVE = [
  "                      .:-=+*######*=-:.                    ",
  "                 .:-=++**############**++=-:.              ",
  "            .:-=++==---::::::::::::::::---==++=-:.         ",
  "       .:-++==--::..   ..::--======--::..   ..::--==++-:   ",
  "   .:=+=-::..    .:-=+*################*+=-:.    ..::-=+=. ",
  ".-+=-:.     .:-=+*##########################*+=-:.     .:-+",
];

/* ───────────── 01 · Brief & Site ───────────── */

function BriefGraphic() {
  const n = useLoop(4200);
  return (
    <div className="relative flex h-[230px] w-full flex-col items-center justify-center overflow-hidden">
      <motion.pre
        aria-hidden
        animate={{ x: [-10, 10] }}
        transition={{
          duration: 3.2,
          repeat: Infinity,
          repeatType: "mirror",
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute inset-x-0 bottom-2 overflow-hidden text-center font-mono text-[10px] leading-[1.35] text-cobalt/75 select-none"
        style={{
          maskImage:
            "radial-gradient(ellipse 75% 85% at 50% 60%, black 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 85% at 50% 60%, black 35%, transparent 100%)",
        }}
      >
        {ASCII_WAVE.join("\n")}
      </motion.pre>

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EXPO }}
        className="relative z-10 w-44 rounded-[2px] bg-[#e6e8e5] p-5 text-ink shadow-[0_24px_48px_-14px_rgb(0_0_0/0.7)]"
      >
        <span
          aria-hidden
          className="absolute top-0 right-0 border-t-[18px] border-l-[18px] border-t-ink border-l-black/15"
        />
        <div className="flex items-center justify-between">
          <span className="h-1.5 w-10 bg-ink/25" />
          <span className="font-mono text-[9px] text-ink/40">01</span>
        </div>
        {/* Lines re-"type" every loop */}
        <div key={n} className="mt-4 space-y-2">
          {["w-full", "w-5/6", "w-3/4"].map((w, i) => (
            <motion.div
              key={w}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.6, delay: 0.3 + i * 0.18, ease: EXPO }}
              className={`h-1.5 origin-left bg-ink/15 ${w}`}
            />
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 border border-ink/15 bg-black/[0.03] p-2">
          <motion.svg
            viewBox="0 0 24 24"
            className="size-4 shrink-0 text-cobalt"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          </motion.svg>
          <div className="flex-1 space-y-1">
            <div className="h-1 w-full bg-ink/20" />
            <div className="h-1 w-2/3 bg-ink/15" />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <span className="h-1.5 w-8 bg-ink/20" />
          <motion.span
            key={n}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.9, ease: EXPO }}
            className="bg-cobalt px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-white"
          >
            BRIEF
          </motion.span>
        </div>
      </motion.div>
    </div>
  );
}

/* ───────────── 02 · Concept & Preliminary Design ───────────── */

// One continuous stroke so the cursor tip and the drawn line stay in sync.
const SKETCH =
  "M60 140 L60 70 L150 70 L150 100 L210 100 L210 140 L110 140 L110 70";
const DRAW_S = 2.6;
const CONCEPT_CYCLE = 4600;

function ConceptGraphic() {
  const n = useLoop(CONCEPT_CYCLE);
  const draw = { duration: DRAW_S, delay: 0.5, ease: "linear" as const };

  return (
    <div className="relative flex h-[230px] w-full items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EXPO }}
        className="relative h-[190px] w-[280px] border border-white/15 bg-white/[0.02]"
      >
        <svg
          width="280"
          height="190"
          viewBox="0 0 280 190"
          fill="none"
          aria-hidden
          className="absolute inset-0"
        >
          {/* Sketch-paper grid */}
          <path
            d="M0 30h280M0 60h280M0 90h280M0 120h280M0 150h280M40 0v190M80 0v190M120 0v190M160 0v190M200 0v190M240 0v190"
            stroke="rgba(255,255,255,0.05)"
          />
          <text
            x="12"
            y="20"
            fill="rgba(255,255,255,0.4)"
            fontSize="8"
            fontFamily="monospace"
          >
            SK-02 · PRELIM
          </text>

          <g key={n}>
            {/* Room bubbles appear first */}
            {[
              { cx: 85, cy: 105, rx: 22, ry: 26, label: "LIVE" },
              { cx: 130, cy: 105, rx: 16, ry: 22, label: "BED" },
              { cx: 182, cy: 120, rx: 20, ry: 14, label: "KIT" },
            ].map((b, i) => (
              <motion.g
                key={b.label}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: i * 0.12, ease: EXPO }}
                style={{ transformOrigin: `${b.cx}px ${b.cy}px` }}
              >
                <ellipse
                  cx={b.cx}
                  cy={b.cy}
                  rx={b.rx}
                  ry={b.ry}
                  stroke="rgba(255,255,255,0.25)"
                  strokeDasharray="2 3"
                />
                <text
                  x={b.cx}
                  y={b.cy + 3}
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.35)"
                  fontSize="7"
                  fontFamily="monospace"
                >
                  {b.label}
                </text>
              </motion.g>
            ))}

            {/* The plan line being drawn */}
            <motion.path
              d={SKETCH}
              stroke="rgba(255,255,255,0.9)"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={draw}
            />

            {/* Sun + daylight rays once the plan closes */}
            <motion.g
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 + DRAW_S }}
            >
              <circle cx="238" cy="36" r="5" fill="#d72892" />
              <motion.path
                d="M230 42 L196 74 M234 46 L212 92"
                stroke="#d72892"
                strokeWidth="1.3"
                strokeDasharray="3 3"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.6, delay: 0.6 + DRAW_S, ease: EXPO }}
              />
            </motion.g>
          </g>
        </svg>

        {/* Cursor rides the exact same path (CSS offset-path in the 280×190 box) */}
        <motion.div
          key={`cursor-${n}`}
          aria-hidden
          className="absolute top-0 left-0"
          // Anchor at the arrow tip so the line starts exactly under it
          style={{
            offsetPath: `path("${SKETCH}")`,
            offsetRotate: "0deg",
            offsetAnchor: "1px 1px",
          }}
          initial={{ offsetDistance: "0%", opacity: 0 }}
          animate={{ offsetDistance: "100%", opacity: [0, 1, 1, 0] }}
          transition={{
            offsetDistance: draw,
            opacity: { duration: DRAW_S + 1, times: [0, 0.15, 0.85, 1] },
          }}
        >
          <svg
            viewBox="0 0 16 16"
            width="16"
            height="16"
            className="drop-shadow-[0_2px_4px_rgb(0_0_0/0.5)]"
          >
            <path
              d="M1 1 L1 13 L4.5 9.8 L7 15 L9 14 L6.6 9 L11 9 Z"
              fill="#fff"
              stroke="#0c0d0e"
              strokeWidth="0.8"
            />
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ───────────── 03 · Detailing ───────────── */

const SHEETS = [
  { code: "ME-401", title: "MEP", x: -54, r: -9 },
  { code: "S-301", title: "STRUCTURE", x: -18, r: -3 },
  { code: "A-201", title: "SECTION", x: 18, r: 3 },
  { code: "A-101", title: "FLOOR PLAN", x: 54, r: 8 },
];
const REV_CYCLE = 1600;

function DedGraphic() {
  const n = useLoop(REV_CYCLE);
  const rev = n % 4;

  return (
    <div className="relative flex h-[230px] w-full items-center justify-center">
      <div className="relative h-[150px] w-[200px]">
        {SHEETS.map((s, i) => {
          const top = i === SHEETS.length - 1;
          return (
            <motion.div
              key={s.code}
              initial={{ opacity: 0, y: 40, x: 0, rotate: 0 }}
              animate={{ opacity: 1, y: 0, x: s.x, rotate: s.r }}
              transition={{ duration: 0.9, delay: i * 0.14, ease: EXPO }}
              className="absolute inset-0 rounded-[2px] bg-[#e6e8e5] p-3 text-ink shadow-[0_18px_36px_-12px_rgb(0_0_0/0.75)]"
            >
              {/* Drawing area */}
              <svg
                viewBox="0 0 176 92"
                className="h-[92px] w-full"
                fill="none"
                aria-hidden
              >
                <path
                  d="M8 80h160M20 80V24h68v56M88 44h68v36"
                  stroke="rgba(12,13,14,0.45)"
                  strokeWidth="1.1"
                />
                <path
                  d="M20 86h68M20 83v6M88 83v6"
                  stroke="rgba(12,13,14,0.25)"
                />
                {top && (
                  // Revision cloud keeps redrawing: revisions are part of DED
                  <motion.path
                    key={n}
                    d="M100 40 q6 -8 12 0 q6 -8 12 0 q8 2 4 10 q8 6 0 12 q2 8 -8 6 q-6 8 -12 0 q-6 8 -12 0 q-8 -2 -4 -10 q-8 -6 0 -12 q-2 -8 8 -6 z"
                    stroke="#d72892"
                    strokeWidth="1.4"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.9, ease: EXPO }}
                  />
                )}
              </svg>
              {/* Title block */}
              <div className="mt-1 flex items-center justify-between border-t border-ink/15 pt-1.5 font-mono text-[8px] text-ink/60">
                <span>
                  {s.code} · {s.title}
                </span>
                {top && (
                  <motion.span
                    key={rev}
                    initial={{ y: 6, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.4, ease: EXPO }}
                    className="bg-cobalt px-1 font-semibold text-white"
                  >
                    REV {String(rev).padStart(2, "0")}
                  </motion.span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="absolute right-3 bottom-2 font-mono text-[10px] text-white/50"
      >
        48 SHEETS · ISSUED FOR CONSTRUCTION
      </motion.span>
    </div>
  );
}

/* ───────────── 04 · Budgeting (RAB) ───────────── */

const COST_ROWS = [
  { label: "Structure", share: 0.38 },
  { label: "Architecture", share: 0.27 },
  { label: "MEP", share: 0.2 },
  { label: "Finishes", share: 0.15 },
];
const COST_TOTAL = 1_248_000_000;
const BUDGET_CYCLE = 5200;
const idr = new Intl.NumberFormat("id-ID");

/** Counts up from 0 on mount; remount (key) to replay. */
function CountUp({ to, delay }: { to: number; delay: number }) {
  const v = useMotionValue(0);
  const text = useTransform(v, (x) => idr.format(Math.round(x)));
  useEffect(() => {
    const c = animate(v, to, { duration: 1.6, delay, ease: [0.16, 1, 0.3, 1] });
    return () => c.stop();
  }, [v, to, delay]);
  return <motion.span>{text}</motion.span>;
}

function BudgetGraphic() {
  const n = useLoop(BUDGET_CYCLE);

  return (
    <div className="relative flex h-[230px] w-full items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EXPO }}
        className="relative w-[290px] rounded-[2px] bg-[#e6e8e5] p-4 text-ink shadow-[0_24px_48px_-14px_rgb(0_0_0/0.7)]"
      >
        <div className="flex items-center justify-between border-b border-ink/15 pb-2 font-mono text-[9px] tracking-wider text-ink/55">
          <span>RAB · COST PLAN</span>
          <span>IDR</span>
        </div>

        <ul key={n} className="mt-3 space-y-2.5">
          {COST_ROWS.map((r, i) => (
            <li
              key={r.label}
              className="grid grid-cols-[4.5rem_1fr_2rem] items-center gap-2 font-mono text-[9px] text-ink/70"
            >
              <span>{r.label}</span>
              <span className="h-1.5 bg-ink/10">
                <motion.span
                  className="block h-full origin-left bg-ink/60"
                  style={{ width: `${(r.share / COST_ROWS[0].share) * 100}%` }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.3 + i * 0.15,
                    ease: EXPO,
                  }}
                />
              </span>
              <span className="text-right">{Math.round(r.share * 100)}%</span>
            </li>
          ))}
        </ul>

        <div
          key={`total-${n}`}
          className="mt-3 flex items-baseline justify-between border-t border-ink/15 pt-2.5"
        >
          <span className="font-mono text-[9px] tracking-wider text-ink/55">
            TOTAL
          </span>
          <span className="font-mono text-sm font-semibold tabular-nums">
            <CountUp to={COST_TOTAL} delay={0.4} />
          </span>
        </div>

        <motion.span
          key={`tag-${n}`}
          initial={{ opacity: 0, scale: 1.6, rotate: -2 }}
          animate={{ opacity: 1, scale: 1, rotate: -8 }}
          transition={{
            delay: 2.1,
            type: "spring",
            stiffness: 420,
            damping: 18,
          }}
          className="absolute -top-3 -right-3 bg-cobalt px-2 py-0.5 font-mono text-[9px] font-bold tracking-widest text-white"
        >
          WITHIN BUDGET
        </motion.span>
      </motion.div>
    </div>
  );
}

/* ───────────── 05 · Monitoring & Quality Control ───────────── */

const CHECKS = ["...", "...", "..."];
const QC_CYCLE = 5200;

function QcGraphic() {
  const n = useLoop(QC_CYCLE);

  return (
    <div className="relative flex h-[230px] w-full items-center justify-center gap-4">
      {/* Site viewfinder */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EXPO }}
        className="relative h-[150px] w-[150px] overflow-hidden bg-white/[0.03]"
      >
        {/* Corner brackets */}
        {[
          "top-1 left-1 border-t border-l",
          "top-1 right-1 border-t border-r",
          "bottom-1 left-1 border-b border-l",
          "bottom-1 right-1 border-b border-r",
        ].map((c) => (
          <span key={c} className={`absolute size-4 border-white/70 ${c}`} />
        ))}
        <svg
          viewBox="0 0 150 150"
          className="absolute inset-0"
          fill="none"
          aria-hidden
        >
          <path
            d="M20 118h110M32 118V64l43-24 43 24v54M60 118V88h30v30M42 76h18v14H42zM90 76h18v14H90z"
            stroke="rgba(255,255,255,0.6)"
            strokeWidth="1.1"
          />
          <path d="M75 70v8M71 74h8" stroke="#d72892" strokeWidth="1" />
        </svg>
        {/* Scan line sweeping the elevation */}
        <motion.span
          aria-hidden
          className="absolute inset-x-0 h-8 bg-linear-to-b from-transparent to-cobalt/30"
          style={{ borderBottom: "1px solid rgb(215 40 146 / 0.9)" }}
          animate={{ top: ["-20%", "100%"] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="absolute top-2 left-3 flex items-center gap-1.5 font-mono text-[8px] text-white/70">
          <motion.span
            className="size-1.5 rounded-full bg-cobalt"
            animate={{ opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          />
          SITE VISIT · 12
        </div>
      </motion.div>

      {/* QC log */}
      <motion.div
        key={n}
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: EXPO }}
        className="relative w-[150px] border border-white/15 bg-white/[0.025] p-3"
      >
        <p className="border-b border-white/10 pb-2 font-mono text-[9px] tracking-wider text-white/50">
          QC CHECKLIST
        </p>
        <ul className="mt-2.5 space-y-2 text-[10px] text-white/80">
          {CHECKS.map((c, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="relative flex size-3 shrink-0 items-center justify-center border border-white/30">
                <svg
                  viewBox="0 0 12 12"
                  className="absolute size-3"
                  fill="none"
                >
                  <motion.path
                    d="M2.5 6.2 L5 8.5 L9.5 3.5"
                    stroke="#d72892"
                    strokeWidth="1.8"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.35, delay: 0.5 + i * 0.45 }}
                  />
                </svg>
              </span>
              {c}
            </li>
          ))}
        </ul>
        <div className="mt-3 h-1 w-full bg-white/10">
          <motion.div
            className="h-full origin-left bg-cobalt"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.4, delay: 0.5, ease: "easeInOut" }}
          />
        </div>

        {/* Approval stamp lands after the last check */}
        <motion.span
          initial={{ opacity: 0, scale: 1.8, rotate: -4 }}
          animate={{ opacity: 1, scale: 1, rotate: -10 }}
          transition={{
            delay: 2.1,
            type: "spring",
            stiffness: 420,
            damping: 18,
          }}
          className="absolute -right-3 -bottom-4 border-2 border-cobalt bg-ink/80 px-2 py-0.5 font-mono text-[9px] font-bold tracking-widest text-cobalt"
        >
          QC APPROVED
        </motion.span>
      </motion.div>
    </div>
  );
}

export function StageGraphic({ index }: { index: number }) {
  if (index === 0) return <BriefGraphic />;
  if (index === 1) return <ConceptGraphic />;
  if (index === 2) return <DedGraphic />;
  if (index === 3) return <BudgetGraphic />;
  return <QcGraphic />;
}

/* ───────────── Prev/next peek silhouettes ───────────── */

const peekBox =
  "relative flex h-40 w-32 items-center justify-center border border-white/15 bg-white/[0.015] transition-colors group-hover:border-white/30";

export function PeekSilhouette({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className={`${peekBox} flex-col items-stretch justify-start p-4`}>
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
    // Line being drawn by a cursor
    return (
      <div className={peekBox}>
        <svg
          viewBox="0 0 100 100"
          className="size-20 text-white/25"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        >
          <path d="M18 78V34h44v20h20v24H40" />
          <path
            d="M40 74v16l4-4 3 6 2-1-3-6h5z"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      </div>
    );
  }
  if (index === 2) {
    // Stack of drawing sheets
    return (
      <div className={peekBox}>
        <div className="relative h-16 w-20">
          {[-8, -2, 5].map((r, i) => (
            <div
              key={r}
              className="absolute inset-0 border border-white/20 bg-white/[0.03]"
              style={{
                transform: `translate(${(i - 1) * 6}px, ${(1 - i) * 4}px) rotate(${r}deg)`,
              }}
            />
          ))}
        </div>
      </div>
    );
  }
  if (index === 3) {
    // Cost bars
    return (
      <div
        className={`${peekBox} flex-col items-stretch justify-center gap-2.5 p-5`}
      >
        {["w-full", "w-3/4", "w-1/2", "w-2/5"].map((w) => (
          <span key={w} className={`h-1.5 bg-white/15 ${w}`} />
        ))}
        <span className="mt-2 h-px w-full bg-white/20" />
      </div>
    );
  }
  // Viewfinder with check
  return (
    <div className={peekBox}>
      <svg
        viewBox="0 0 100 100"
        className="size-20 text-white/25"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <path d="M18 30V18h12M70 18h12v12M82 70v12H70M30 82H18V70" />
        <path d="M36 52l10 10 18-22" />
      </svg>
    </div>
  );
}
