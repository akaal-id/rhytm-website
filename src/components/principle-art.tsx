import styles from "./principle-art.module.css";

type El = React.CSSProperties;
const d = (s: number) => ({ "--d": `${s}s` }) as El;

// Faint dashed grid that is always there, so the art never starts empty.
function Grid() {
  const xs = Array.from({ length: 11 }, (_, i) => 40 + i * 40);
  const ys = Array.from({ length: 7 }, (_, i) => 40 + i * 40);
  return (
    <g className={styles.guide}>
      {xs.map((x) => (
        <line key={`x${x}`} x1={x} y1={20} x2={x} y2={300} />
      ))}
      {ys.map((y) => (
        <line key={`y${y}`} x1={20} y1={y} x2={460} y2={y} />
      ))}
    </g>
  );
}

/** 01 — a floor plan whose walls draw in, then each room takes a purpose. */
function Plan() {
  const walls = [
    "M40 30H440V290H40Z",
    "M40 170H110M150 170H330M370 170H440",
    "M260 30V170",
    "M200 170V290",
    "M280 170V290",
  ];
  const rooms: [number, number, number, number, string][] = [
    [40, 30, 220, 140, "Live"],
    [260, 30, 180, 140, "Cook"],
    [40, 170, 160, 120, "Rest"],
    [200, 170, 80, 120, "Bath"],
    [280, 170, 160, 120, "Work"],
  ];
  return (
    <>
      {rooms.map(([x, y, w, h], i) => (
        <rect key={i} className={styles.fill} style={d(1.6 + i * 0.35)} x={x} y={y} width={w} height={h} />
      ))}
      {walls.map((p, i) => (
        <path key={p} className={styles.line} style={d(i * 0.22)} d={p} pathLength={1} />
      ))}
      <path className={styles.line} style={d(1.2)} d="M110 170A40 40 0 0 1 150 130" pathLength={1} />
      <path className={styles.line} style={d(1.3)} d="M370 170A40 40 0 0 0 330 130" pathLength={1} />
      {rooms.map(([x, y, w, h, t], i) => (
        <text key={t} className={styles.label} style={d(1.7 + i * 0.35)} x={x + w / 2} y={y + h / 2}>
          {t}
        </text>
      ))}
      <path className={styles.line} style={d(1)} d="M40 308H440M40 302V314M440 302V314" pathLength={1} />
    </>
  );
}

/** 02 — a wall section: timber, concrete, stone and glass, each in its own grain. */
function Section() {
  const cols = [60, 150, 240, 330];
  const names = ["Timber", "Concrete", "Stone", "Glass"];
  // Deterministic aggregate for the concrete layer
  const dots = Array.from({ length: 26 }, (_, i) => [
    160 + ((i * 37) % 70),
    52 + ((i * 53) % 196),
    1.2 + (i % 3) * 0.6,
  ]);
  const stones = [
    "M240 40L300 40L292 92L240 100Z",
    "M300 40L330 40L330 120L292 92Z",
    "M240 100L292 92L330 120L318 176L240 168Z",
    "M240 168L318 176L330 200L330 260L276 260L240 232Z",
    "M240 232L276 260L240 260Z",
  ];
  return (
    <>
      <clipPath id="pa-glass">
        <rect x={330} y={40} width={90} height={220} />
      </clipPath>
      {cols.map((x, i) => (
        <path key={x} className={styles.line} style={d(i * 0.18)} d={`M${x} 40H${x + 90}V260H${x}Z`} pathLength={1} />
      ))}
      {[78, 98, 118, 138].map((x, i) => (
        <path key={x} className={styles.line} style={d(0.9 + i * 0.12)} d={`M${x} 40C${x + 9} 100 ${x - 9} 170 ${x} 260`} pathLength={1} />
      ))}
      {dots.map(([cx, cy, r], i) => (
        <circle key={i} className={styles.dot} style={d(1.4 + (i % 9) * 0.08)} cx={cx} cy={cy} r={r} />
      ))}
      {stones.map((p, i) => (
        <path key={p} className={styles.line} style={d(1.9 + i * 0.14)} d={p} pathLength={1} />
      ))}
      <g clipPath="url(#pa-glass)">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} className={styles.line} style={d(2.5 + i * 0.08)} d={`M330 ${70 + i * 40}L420 ${i * 40 - 20}`} pathLength={1} />
        ))}
      </g>
      {names.map((t, i) => (
        <text key={t} className={styles.label} style={d(2.8 + i * 0.15)} x={cols[i] + 45} y={290}>
          {t}
        </text>
      ))}
    </>
  );
}

/** 03 — one footprint dividing itself into modules that fit with nothing left over. */
function Modules() {
  const cuts = [
    "M240 30V290",
    "M60 150H240",
    "M240 110H420",
    "M150 150V290",
    "M330 110V290",
    "M240 210H330",
  ];
  const mods: [number, number, number, number][] = [
    [60, 30, 180, 120],
    [240, 30, 180, 80],
    [60, 150, 90, 140],
    [150, 150, 90, 140],
    [240, 110, 90, 100],
    [330, 110, 90, 180],
    [240, 210, 90, 80],
  ];
  return (
    <>
      <rect className={styles.excess} x={30} y={12} width={420} height={296} />
      {mods.map(([x, y, w, h], i) => (
        <rect key={i} className={styles.fill} style={d(1.9 + i * 0.22)} x={x + 6} y={y + 6} width={w - 12} height={h - 12} />
      ))}
      <path className={styles.line} style={d(0)} d="M60 30H420V290H60Z" pathLength={1} />
      {cuts.map((p, i) => (
        <path key={p} className={styles.line} style={d(0.6 + i * 0.2)} d={p} pathLength={1} />
      ))}
      <text className={styles.label} style={d(3.6)} x={240} y={304}>
        100% in use
      </text>
    </>
  );
}

const ARTS = [Plan, Section, Modules];

export function PrincipleArt({ index, className }: { index: number; className?: string }) {
  const Art = ARTS[index] ?? Plan;
  return (
    <svg viewBox="0 0 480 320" className={`${styles.svg} ${className ?? ""}`} aria-hidden>
      <Grid />
      <Art />
    </svg>
  );
}
