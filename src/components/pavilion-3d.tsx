"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import styles from "./pavilion-3d.module.css";

type V3 = [number, number, number];
type BoxSpec = {
  cx: number;
  cy: number;
  cz: number;
  w: number;
  h: number;
  d: number;
  alpha: number;
  fillAlpha?: number;
};

const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
];

const FACES: [number, number, number, number][] = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [0, 1, 5, 4],
  [2, 3, 7, 6],
  [1, 2, 6, 5],
  [0, 3, 7, 4],
];

function boxVertices(b: BoxSpec): V3[] {
  const hw = b.w / 2;
  const hh = b.h / 2;
  const hd = b.d / 2;
  return [
    [b.cx - hw, b.cy - hh, b.cz - hd],
    [b.cx + hw, b.cy - hh, b.cz - hd],
    [b.cx + hw, b.cy + hh, b.cz - hd],
    [b.cx - hw, b.cy + hh, b.cz - hd],
    [b.cx - hw, b.cy - hh, b.cz + hd],
    [b.cx + hw, b.cy - hh, b.cz + hd],
    [b.cx + hw, b.cy + hh, b.cz + hd],
    [b.cx - hw, b.cy + hh, b.cz + hd],
  ];
}

function rotate(v: V3, rx: number, ry: number): V3 {
  const [x, y, z] = v;
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const x1 = x * cosY - z * sinY;
  const z1 = x * sinY + z * cosY;
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;
  return [x1, y2, z2];
}

function project(
  v: V3,
  cx: number,
  cy: number,
  dist: number
): { x: number; y: number; z: number } {
  const [x, y, z] = v;
  const scale = dist / (dist + z);
  return { x: cx + x * scale, y: cy + y * scale, z };
}

const PAVILION: BoxSpec[] = [
  { cx: 0, cy: 38, cz: 0, w: 170, h: 12, d: 124, alpha: 0.45, fillAlpha: 0.05 },
  { cx: -22, cy: 0, cz: -10, w: 102, h: 64, d: 86, alpha: 0.7, fillAlpha: 0.08 },
  { cx: 34, cy: 8, cz: 18, w: 72, h: 48, d: 68, alpha: 0.58, fillAlpha: 0.06 },
  { cx: 6, cy: -40, cz: 4, w: 152, h: 10, d: 106, alpha: 0.9, fillAlpha: 0.12 },
];

export function Pavilion3D({
  className = "",
  tone = "light",
}: {
  className?: string;
  /** "light" = white lines for dark grounds, "brand" = soft logo magenta (--color-cobalt) for light grounds. */
  tone?: "light" | "brand";
}) {
  const rgb = tone === "brand" ? "215, 40, 146" : "255, 255, 255";
  const fade = tone === "brand" ? 0.5 : 1;
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  const baseRot = useRef({ x: 0.34, y: -0.58 });
  const hoverTilt = useRef({ x: 0, y: 0 });
  const currentRot = useRef({ x: 0.34, y: -0.58 });
  const isDragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const onPointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDragging.current = true;
    lastPointer.current = { x: e.clientX, y: e.clientY };
  }, []);

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (reduceMotion) return;

      if (isDragging.current) {
        const dx = e.clientX - lastPointer.current.x;
        const dy = e.clientY - lastPointer.current.y;
        lastPointer.current = { x: e.clientX, y: e.clientY };

        baseRot.current = {
          x: Math.max(-0.75, Math.min(0.75, baseRot.current.x + dy * 0.006)),
          y: baseRot.current.y + dx * 0.006,
        };
        return;
      }

      const el = stageRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      hoverTilt.current = { x: ny * 0.22, y: nx * 0.32 };
    },
    [reduceMotion]
  );

  const onPointerUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  const onPointerLeave = useCallback(() => {
    isDragging.current = false;
    hoverTilt.current = { x: 0, y: 0 };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const { width, height } = stage.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    let lastTime = 0;
    let inView = false;

    const draw = (t: number) => {
      const dt = lastTime ? Math.min(50, t - lastTime) : 16;
      lastTime = t;

      const w = stage.clientWidth;
      const h = stage.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (!reduceMotion && !isDragging.current) {
        baseRot.current.y += dt * 0.00022;
      }

      const targetX = baseRot.current.x + hoverTilt.current.x;
      const targetY = baseRot.current.y + hoverTilt.current.y;

      const rx = reduceMotion
        ? targetX
        : lerp(currentRot.current.x, targetX, 0.1);
      const ry = reduceMotion
        ? targetY
        : lerp(currentRot.current.y, targetY, 0.1);

      currentRot.current.x = rx;
      currentRot.current.y = ry;

      const cx = w * 0.5;
      const cy = h * 0.5;
      const dist = 680;
      const scale = Math.min(w, h) / 290;

      const sorted = PAVILION.map((box) => {
        const centerRot = rotate([box.cx, box.cy, box.cz], rx, ry);
        const verts = boxVertices(box).map((v) => {
          const r = rotate([v[0] * scale, v[1] * scale, v[2] * scale], rx, ry);
          return project(r, cx, cy, dist);
        });
        return { box, z: centerRot[2], verts };
      }).sort((a, b) => b.z - a.z);

      for (const { box, verts } of sorted) {
        if (box.fillAlpha) {
          ctx.fillStyle = `rgba(${rgb}, ${box.fillAlpha * fade})`;
          for (const [a, b, c, d] of FACES) {
            ctx.beginPath();
            ctx.moveTo(verts[a].x, verts[a].y);
            ctx.lineTo(verts[b].x, verts[b].y);
            ctx.lineTo(verts[c].x, verts[c].y);
            ctx.lineTo(verts[d].x, verts[d].y);
            ctx.closePath();
            ctx.fill();
          }
        }

        ctx.lineWidth = 1.2;
        ctx.strokeStyle = `rgba(${rgb}, ${box.alpha * fade})`;
        ctx.beginPath();
        for (const [a, b] of EDGES) {
          ctx.moveTo(verts[a].x, verts[a].y);
          ctx.lineTo(verts[b].x, verts[b].y);
        }
        ctx.stroke();
      }

      if (!reduceMotion && inView) {
        rafRef.current = requestAnimationFrame(draw);
      }
    };

    draw(0);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        cancelAnimationFrame(rafRef.current);
        if (inView) {
          lastTime = 0;
          if (reduceMotion) {
            draw(0);
          } else {
            rafRef.current = requestAnimationFrame(draw);
          }
        }
      },
      { threshold: 0 }
    );
    io.observe(stage);

    return () => {
      cancelAnimationFrame(rafRef.current);
      io.disconnect();
      ro.disconnect();
    };
  }, [reduceMotion, rgb, fade]);

  return (
    <div
      ref={stageRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerLeave}
      className={`${styles.stage} ${className}`}
    >
      <canvas ref={canvasRef} aria-hidden className={styles.canvas} />
    </div>
  );
}
