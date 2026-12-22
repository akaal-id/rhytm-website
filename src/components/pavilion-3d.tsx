"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import * as THREE from "three";
import { CircleCursor } from "@/components/circle-cursor";
import styles from "./pavilion-3d.module.css";

/* Modern shed-roof house + tree, drawn as strokes. Units ≈ metres; X = length, Z = depth (front = +Z). */
const ROOF_BACK = 6; // roof height at the back wall (z = -3)
const SLOPE = 0.4; // mono-pitch roof drops toward the front
const roofY = (z: number) => ROOF_BACK - SLOPE * (z + 3);

export type PartRole = "plinth" | "mass" | "detail";

export type Part = {
  geo: THREE.BufferGeometry;
  strong: boolean;
  fill: boolean;
  role?: PartRole;
};

export function box(
  parts: Part[],
  [x0, y0, z0]: [number, number, number],
  [x1, y1, z1]: [number, number, number],
  strong = true,
  fill = true,
  role?: PartRole
) {
  const geo = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  geo.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  parts.push({ geo, strong, fill, role });
}

/** Thin member between two points in the YZ plane (tilted columns, roof slab). */
export function beam(
  parts: Part[],
  x: number,
  [y0, z0]: [number, number],
  [y1, z1]: [number, number],
  [w, t]: [number, number],
  strong = false,
  role: PartRole = "detail"
) {
  const len = Math.hypot(y1 - y0, z1 - z0);
  const geo = new THREE.BoxGeometry(w, len, t);
  geo.rotateX(Math.atan2(z1 - z0, y1 - y0));
  geo.translate(x, (y0 + y1) / 2, (z0 + z1) / 2);
  parts.push({ geo, strong, fill: true, role });
}

export function buildHouse() {
  const parts: Part[] = [];
  const lines: number[] = []; // loose details: windows, railings

  // Plinth, veranda deck, side deck
  box(parts, [-8, 0, -3.8], [7.2, 0.5, 4.6], true, true, "plinth");
  box(parts, [-7.6, 0.5, 2], [3.2, 0.8, 4.5], false, true, "plinth");
  box(parts, [3.2, 0.5, -2], [6.8, 0.7, 2], false, true, "plinth");

  // Steps down from the veranda
  box(parts, [-4.6, 0, 4.6], [-3, 0.55, 5.1], false);
  box(parts, [-4.6, 0, 5.1], [-3, 0.28, 5.6], false);

  // Main volume + dark gable frame: wall profile rising to the back, extruded along X
  const volume = (x0: number, len: number, pad: number) => {
    const shape = new THREE.Shape(
      [
        [-3 - pad, 0.8],
        [2 + pad, 0.8],
        [2 + pad, roofY(2 + pad)],
        [-3 - pad, roofY(-3 - pad)],
      ].map(([z, y]) => new THREE.Vector2(-z, y))
    );
    const geo = new THREE.ExtrudeGeometry(shape, { depth: len, bevelEnabled: false });
    geo.rotateY(Math.PI / 2);
    geo.translate(x0, 0, 0);
    parts.push({ geo, strong: true, fill: true });
  };
  volume(-7, 8, 0);
  volume(1, 2.25, 0.15);

  // Roof slab overhanging the veranda
  const t = 0.22;
  const roofLen = 11;
  const roof = new THREE.BoxGeometry(roofLen, t, Math.hypot(8.1, 8.1 * SLOPE));
  roof.rotateX(Math.atan(SLOPE));
  roof.translate(-7.6 + roofLen / 2, roofY(0.75) + t / 2, 0.75);
  parts.push({ geo: roof, strong: true, fill: true });

  // Tilted timber columns along the front
  for (let i = 0; i < 10; i++) {
    const x = -7.35 + i * (10.2 / 9);
    beam(parts, x, [0.8, 4.3], [roofY(4.65) - 0.05, 4.65], [0.16, 0.16]);
  }

  // Railing with a gap for the steps
  const rail = (xa: number, xb: number) => {
    for (const y of [1.25, 1.55, 1.85]) lines.push(xa, y, 4.2, xb, y, 4.2);
  };
  rail(-7.4, -4.6);
  rail(-3, 2.9);

  // Sliding doors on the front wall
  const rect = (pts: [number, number, number][]) =>
    pts.forEach((p, i) => lines.push(...p, ...pts[(i + 1) % pts.length]));
  for (const [xa, xb] of [
    [-3, -1.6],
    [-0.8, 0.6],
  ]) {
    const z = 2.02;
    rect([
      [xa, 0.8, z],
      [xb, 0.8, z],
      [xb, 3, z],
      [xa, 3, z],
    ]);
    lines.push((xa + xb) / 2, 0.8, z, (xa + xb) / 2, 3, z);
  }

  // Gable end: dark frame, tall gridded glazing following the roof, slim slot window
  const g = 3.27;
  const [za, zb] = [-0.6, 1.6];
  rect([
    [g, 1.2, za],
    [g, 1.2, zb],
    [g, roofY(zb) - 0.45, zb],
    [g, roofY(za) - 0.45, za],
  ]);
  lines.push(g, 1.2, 0.5, g, roofY(0.5) - 0.45, 0.5);
  for (const y of [2.5, 3.5]) lines.push(g, y, za, g, y, zb);
  rect([
    [g, 1.2, -2.4],
    [g, 1.2, -1.7],
    [g, roofY(-1.7) - 0.6, -1.7],
    [g, roofY(-2.4) - 0.6, -2.4],
  ]);

  // Slatted pergola beside the gable, its top stepping down away from the house
  const pTop = (x: number) => 4.4 - 0.6 * (x - 3.4);
  for (let x = 3.45; x <= 6.7; x += 0.32) {
    box(parts, [x, 0.7, 1.75], [x + 0.08, pTop(x), 1.9], false);
    box(parts, [x, pTop(x) - 0.12, -1.9], [x + 0.08, pTop(x), 1.9], false, false);
  }
  for (let z = -1.6; z <= 1.6; z += 0.45) {
    box(parts, [6.62, 0.7, z], [6.7, pTop(6.62), z + 0.08], false);
  }

  // Tree behind the left corner: trunk + low-poly canopy
  box(parts, [-6.75, 0, -4.85], [-6.6, 3.4, -4.7], false);
  for (const [r, x, y, z] of [
    [1.6, -6.7, 4.5, -4.8],
    [1.15, -7.6, 3.6, -3.9],
  ]) {
    const canopy = new THREE.IcosahedronGeometry(r, 0);
    canopy.translate(x, y, z);
    parts.push({ geo: canopy, strong: false, fill: true });
  }

  return { parts, lines };
}

/* Two-storey gabled villa with a terraced single-storey wing, portal pergola, pool and lawn. */
export function buildVilla() {
  const parts: Part[] = [];
  const lines: number[] = [];
  const rect = (pts: [number, number, number][]) =>
    pts.forEach((p, i) => lines.push(...p, ...pts[(i + 1) % pts.length]));
  const prism = (pts: [number, number][], y0: number, h: number, strong = true) => {
    // Footprint in XZ, extruded up from y0
    const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, y0, 0);
    parts.push({ geo, strong, fill: true });
  };

  // Paved ground, lawn, pool
  box(parts, [-11, -0.3, -6], [9.5, 0, 9.5], true, true, "plinth");
  box(parts, [3.5, 0, 4], [8.5, 0.12, 8.5], false, true, "plinth");
  prism(
    [
      [-9, 3.2],
      [-3, 3.2],
      [-1.6, 6.4],
      [-4.2, 8.6],
      [-9.4, 7.6],
    ],
    0,
    0.06,
    false
  );

  // Two-storey block, gable facing front
  const gable = new THREE.Shape(
    [
      [1, 0.4],
      [7, 0.4],
      [7, 5.6],
      [4, 8],
      [1, 5.6],
    ].map(([x, y]) => new THREE.Vector2(x, y))
  );
  const block = new THREE.ExtrudeGeometry(gable, { depth: 7, bevelEnabled: false });
  block.translate(0, 0, -5);
  parts.push({ geo: block, strong: true, fill: true });
  box(parts, [0.8, 0, -5.2], [7.2, 0.4, 2.2]);

  // Pitched roof, two slabs with overhang
  const pitch = Math.atan(0.8);
  const slab = Math.hypot(3.6, 2.88);
  for (const side of [-1, 1]) {
    const roof = new THREE.BoxGeometry(slab, 0.2, 8.2);
    roof.rotateZ(-side * pitch);
    roof.translate(4 + side * 1.8, 6.56 + 0.12, -1.4);
    parts.push({ geo: roof, strong: true, fill: true });
  }

  // Chimney with a hipped cap
  box(parts, [1.6, 0.4, -4.4], [2.8, 9.2, -3.2]);
  const cap = new THREE.ConeGeometry(1.05, 0.6, 4);
  cap.rotateY(Math.PI / 4);
  cap.translate(2.2, 9.6, -3.8);
  parts.push({ geo: cap, strong: true, fill: true });

  // Gable glazing: framed two-storey window with a glass balcony
  const gz = 2.02;
  rect([
    [2.2, 0.6, gz],
    [5.8, 0.6, gz],
    [5.8, 5.3, gz],
    [2.2, 5.3, gz],
  ]);
  for (const x of [3.4, 4.6]) lines.push(x, 0.6, gz, x, 5.3, gz);
  for (const y of [1.9, 4.3]) lines.push(2.2, y, gz, 5.8, y, gz);
  box(parts, [2.2, 2.8, 2], [5.8, 3, 2.7]);
  box(parts, [2.2, 3, 2.62], [5.8, 3.7, 2.7], false);

  // Upper windows on the side wall
  for (const [za, zb] of [
    [-3, -2],
    [-1.4, -0.4],
  ]) {
    rect([
      [0.98, 3.7, za],
      [0.98, 3.7, zb],
      [0.98, 5, zb],
      [0.98, 5, za],
    ]);
  }

  // Single-storey wing with a chamfered corner and a roof terrace
  const wing: [number, number][] = [
    [-10, -4],
    [1, -4],
    [1, 1.5],
    [-8.5, 1.5],
    [-10, 0],
  ];
  prism(wing, 0, 3.8);
  for (const [xa, xb] of [
    [-7.4, -4.4],
    [-3.6, -0.6],
  ]) {
    const z = 1.52;
    rect([
      [xa, 1.4, z],
      [xb, 1.4, z],
      [xb, 3, z],
      [xa, 3, z],
    ]);
    lines.push((xa + xb) / 2, 1.4, z, (xa + xb) / 2, 3, z);
  }

  // Terrace glass rail: posts + top rail along the open edges
  const railPts = [wing[2], wing[3], wing[4], wing[0], wing[1]];
  for (let i = 0; i < railPts.length - 1; i++) {
    const [ax, az] = railPts[i];
    const [bx, bz] = railPts[i + 1];
    lines.push(ax, 4.7, az, bx, 4.7, bz, ax, 3.8, az, ax, 4.7, az);
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 2.2));
    for (let k = 1; k < n; k++) {
      const x = ax + ((bx - ax) * k) / n;
      const z = az + ((bz - az) * k) / n;
      lines.push(x, 3.8, z, x, 4.7, z);
    }
  }

  // Roof planter with a cypress
  const planter = new THREE.CylinderGeometry(1.1, 1.1, 0.35, 12);
  planter.translate(-6, 3.98, -1.6);
  parts.push({ geo: planter, strong: false, fill: true });
  for (const [r, h, y] of [
    [0.95, 1.8, 5],
    [0.7, 1.5, 6],
  ]) {
    const cone = new THREE.ConeGeometry(r, h, 6);
    cone.translate(-6, y, -1.6);
    parts.push({ geo: cone, strong: false, fill: true });
  }

  // Entrance: steps under a flat canopy, then portal frames stepping forward
  box(parts, [-0.4, 3.5, 1.5], [3, 3.75, 3.1]);
  box(parts, [0.2, 0, 1.6], [2.4, 0.4, 2.4], false);
  box(parts, [0.2, 0, 2.4], [2.4, 0.2, 3.1], false);
  for (const z of [3.2, 4.2, 5.2, 6.2]) {
    box(parts, [-0.3, 0, z], [0, 3.5, z + 0.3], false);
    box(parts, [2.6, 0, z], [2.9, 3.5, z + 0.3], false);
    box(parts, [-0.3, 3.2, z], [2.9, 3.5, z + 0.3], false);
  }

  // Lamp posts
  for (const [x, z] of [
    [-6.2, 8.6],
    [3, 6.8],
    [6, 4.6],
    [8.6, -1],
  ]) {
    box(parts, [x - 0.06, 0, z - 0.06], [x + 0.06, 2.8, z + 0.06], false, false);
    box(parts, [x - 0.2, 2.8, z - 0.2], [x + 0.2, 3.3, z + 0.2], false);
  }

  return { parts, lines };
}

export function Pavilion3D({
  className = "",
  tone = "light",
  cursor = true,
}: {
  className?: string;
  /** Own "Reshape" circle cursor; off where a parent cursor already handles it (intro). */
  cursor?: boolean;
  /** "light" = white lines for dark grounds, "brand" = soft logo magenta (--color-cobalt) for light grounds. */
  tone?: "light" | "brand";
}) {
  const color = tone === "brand" ? "#d72892" : "#ffffff";
  const fade = tone === "brand" ? 0.5 : 1;
  const stageRef = useRef<HTMLDivElement>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  const baseRot = useRef({ x: 0.34, y: -0.58 });
  const hoverTilt = useRef({ x: 0, y: 0 });
  const currentRot = useRef({ x: 0.34, y: -0.58 });
  const isDragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const downAt = useRef({ x: 0, y: 0 });
  const shape = useRef(0); // 0 = house, 1 = villa; survives effect re-runs
  const reshapeRef = useRef<() => void>(() => {});
  const reshape = useCallback(() => reshapeRef.current(), []);
  const labelFor = useCallback(
    (el: Element) => (stageRef.current?.contains(el) ? "Reshape" : null),
    []
  );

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
    downAt.current = { x: e.clientX, y: e.clientY };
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

  const onPointerUp = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!isDragging.current) return;
      isDragging.current = false;
      // A press that barely moved is a click: reshape. Anything longer was a drag-rotate.
      const moved = Math.hypot(
        e.clientX - downAt.current.x,
        e.clientY - downAt.current.y
      );
      if (e.type === "pointerup" && moved < 6) reshape();
    },
    [reshape]
  );

  const onPointerLeave = useCallback(() => {
    isDragging.current = false;
    hoverTilt.current = { x: 0, y: 0 };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.className = styles.canvas;
    renderer.domElement.setAttribute("aria-hidden", "true");
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
    const tilt = new THREE.Group(); // X rotation
    const spin = new THREE.Group(); // Y rotation
    tilt.add(spin);
    scene.add(tilt);

    // Each model owns its materials so the two can crossfade independently
    const owned: THREE.BufferGeometry[] = [];
    const makeModel = ({ parts, lines }: ReturnType<typeof buildHouse>) => {
      const line = (opacity: number) =>
        new THREE.LineBasicMaterial({ color, transparent: true, opacity });
      const strong = line(0.9 * fade);
      const soft = line(0.5 * fade);
      // Faint fill that still writes depth, so hidden edges drop out (clean line drawing)
      const fill = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.06 * fade,
        side: THREE.DoubleSide,
        depthWrite: true,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      });
      const group = new THREE.Group();
      for (const p of parts) {
        if (p.fill) group.add(new THREE.Mesh(p.geo, fill));
        const edges = new THREE.EdgesGeometry(p.geo, 15);
        const seg = new THREE.LineSegments(edges, p.strong ? strong : soft);
        seg.renderOrder = 1;
        group.add(seg);
        owned.push(p.geo, edges);
      }
      const detail = new THREE.BufferGeometry();
      detail.setAttribute("position", new THREE.Float32BufferAttribute(lines, 3));
      const detailSeg = new THREE.LineSegments(detail, soft);
      detailSeg.renderOrder = 1;
      group.add(detailSeg);
      owned.push(detail);

      // Centre on the pivot and normalise to a unit bounding sphere
      const sphere = new THREE.Box3()
        .setFromObject(group)
        .getBoundingSphere(new THREE.Sphere());
      group.children.forEach((c) => c.position.sub(sphere.center));
      const holder = new THREE.Group();
      holder.add(group);
      group.scale.setScalar(1 / sphere.radius);
      spin.add(holder);

      const mats = [strong, soft, fill];
      const base = mats.map((m) => m.opacity);
      return {
        holder,
        mats,
        set(a: number) {
          holder.visible = a > 0.001;
          holder.scale.setScalar(0.94 + 0.06 * a);
          mats.forEach((m, i) => (m.opacity = base[i] * a));
          // Only an opaque-enough model may hide lines, else it masks the other mid-fade
          fill.depthWrite = a > 0.99;
        },
      };
    };
    const models = [makeModel(buildHouse()), makeModel(buildVilla())];
    const sphere = { radius: 1 };

    const resize = () => {
      const { width, height } = stage.getBoundingClientRect();
      const w = Math.max(1, width);
      const h = Math.max(1, height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const fov = THREE.MathUtils.degToRad(camera.fov) / 2;
      const fit = Math.min(fov, Math.atan(Math.tan(fov) * camera.aspect));
      camera.position.set(0, 0, (sphere.radius / Math.sin(fit)) * 1.02);
      camera.updateProjectionMatrix();
    };

    const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
    let lastTime = 0;
    let inView = false;
    let raf = 0;
    const FADE = 1100;
    const smooth = (x: number) => x * x * (3 - 2 * x);
    let progress = shape.current; // eases toward shape.current

    reshapeRef.current = () => {
      shape.current = 1 - shape.current;
      if (reduceMotion) progress = shape.current;
      if (reduceMotion || !inView) draw(0);
    };
    const draw = (time: number) => {
      const dt = lastTime ? Math.min(50, time - lastTime) : 16;
      lastTime = time;

      if (!reduceMotion && !isDragging.current) {
        baseRot.current.y += dt * 0.00022;
      }
      const step = dt / FADE;
      progress += Math.max(-step, Math.min(step, shape.current - progress));
      const m = smooth(progress);
      models[0].set(1 - m);
      models[1].set(m);
      const tx = baseRot.current.x + hoverTilt.current.x;
      const ty = baseRot.current.y + hoverTilt.current.y;
      const k = reduceMotion ? 1 : 0.1;
      currentRot.current.x = lerp(currentRot.current.x, tx, k);
      currentRot.current.y = lerp(currentRot.current.y, ty, k);

      tilt.rotation.x = currentRot.current.x;
      spin.rotation.y = currentRot.current.y;
      renderer.render(scene, camera);

      if (!reduceMotion && inView) raf = requestAnimationFrame(draw);
    };

    resize();
    draw(0);
    const ro = new ResizeObserver(() => {
      resize();
      if (reduceMotion || !inView) draw(0);
    });
    ro.observe(stage);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        cancelAnimationFrame(raf);
        if (inView) {
          lastTime = 0;
          if (reduceMotion) draw(0);
          else raf = requestAnimationFrame(draw);
        }
      },
      { threshold: 0 }
    );
    io.observe(stage);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      owned.forEach((g) => g.dispose());
      models.forEach((md) => md.mats.forEach((m) => m.dispose()));
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reduceMotion, color, fade]);

  return (
    <div
      ref={stageRef}
      data-reshape
      role="button"
      tabIndex={0}
      aria-label="Reshape the building"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          reshape();
        }
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerLeave}
      className={`${styles.stage} ${className}`}
    >
      {cursor && <CircleCursor labelFor={labelFor} />}
    </div>
  );
}
