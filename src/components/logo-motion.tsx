"use client";

import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import * as THREE from "three";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import styles from "./logo-motion.module.css";

/* The Rhythm mark (Assets/Logo/Logo-motion.svg) as a stroke-style solid, moving like Pavilion3D. */

// Mark outline + construction guides, in the SVG's 1080 space; the mark centres on (540, 541.6).
const MARK = [
  "M439.977 258.681 C471.252 247.628 504.906 241.615 539.966 241.615 C575.033 241.615 608.696 247.631 639.977 258.689 C652.915 263.263 665.446 268.699 677.501 274.928 C654.419 307.009 640.605 346.203 639.977 388.592 L639.977 388.592 L639.977 388.592 C639.962 389.598 639.954 390.605 639.954 391.615 C639.954 392.624 639.962 393.631 639.977 394.637 L639.977 429.79 C613.439 406.038 578.395 391.595 539.977 391.595 C501.559 391.595 466.515 406.038 439.977 429.79 C409.289 457.256 389.977 497.17 389.977 541.595 L389.977 541.602 L389.977 541.605 L389.977 541.607 L389.977 541.61 L389.977 559.319 L389.977 691.615 L389.966 691.615 C389.966 725.391 378.802 756.561 359.962 781.634 C332.595 818.056 289.032 841.615 239.966 841.615 L239.966 541.659 L239.966 541.657 L239.966 541.655 L239.966 541.654 L239.966 541.652 L239.966 541.649 L239.966 541.647 L239.966 541.645 L239.966 541.642 L239.966 541.64 L239.966 541.637 L239.966 541.615 C239.966 524.59 241.384 507.896 244.108 491.645 C259.155 401.899 314.049 325.66 389.977 281.743 C405.788 272.597 422.511 264.854 439.977 258.681 Z",
  "M719.969 301.595 C747.334 265.176 790.892 241.618 839.953 241.615 C839.957 241.615 839.962 241.615 839.966 241.615 L839.966 491.603 L839.966 541.615 C839.966 541.617 839.966 541.62 839.966 541.623 C839.966 541.625 839.966 541.627 839.966 541.629 C839.966 541.629 839.966 541.63 839.966 541.63 L839.966 541.631 L839.966 541.632 L839.966 541.632 L839.966 541.635 L839.966 541.639 L839.966 541.642 L839.966 541.644 L839.966 541.647 L839.966 541.649 L839.966 541.651 L839.966 541.652 L839.966 541.653 L839.966 541.653 L839.966 541.654 L839.966 541.655 L839.966 541.655 L839.966 541.656 L839.966 591.626 L839.966 841.615 C790.9 841.615 747.336 818.056 719.969 781.634 C710.399 788.822 700.386 795.451 689.977 801.473 C689.969 801.478 689.962 801.482 689.954 801.486 C685.863 803.853 681.711 806.125 677.501 808.301 C665.446 814.53 652.915 819.966 639.977 824.54 C608.696 835.598 575.033 841.615 539.966 841.615 C504.906 841.615 471.252 835.601 439.977 824.548 C427.03 819.973 414.492 814.534 402.43 808.301 C426.06 775.459 439.977 735.162 439.977 691.615 L439.977 653.401 C466.515 677.153 501.559 691.595 539.977 691.595 C578.395 691.595 613.439 677.153 639.977 653.401 C641.498 652.039 642.991 650.647 644.455 649.226 C668.235 626.138 684.389 595.238 688.776 560.666 C689.568 554.421 689.977 548.056 689.977 541.595 L689.977 523.935 L689.977 393.465 L689.977 393.465 C689.969 392.849 689.966 392.232 689.966 391.615 C689.966 390.997 689.969 390.38 689.977 389.764 L689.977 389.764 C690.377 356.699 701.474 326.21 719.969 301.595 Z",
];
const CIRCLES: [number, number, number][] = [
  [540, 541.6, 300],
  [540, 541.6, 150],
  [240, 691.6, 150],
  [840, 691.6, 150],
  [840, 391.6, 150],
  [240, 691.6, 200],
  [840, 691.6, 200],
  [840, 391.6, 200],
];
const RECTS: [number, number, number, number][] = [
  [240, 241.6, 150, 600],
  [690, 241.6, 150, 600],
  [390, 241.6, 50, 600],
  [640, 241.6, 50, 600],
];
// Trim slot per guide (index into CIRCLES then RECTS): big ring, rails, then the smaller/outer rings
const ORDER = [0, 8, 9, 1, 10, 11, 2, 4, 3, 5, 7, 6];
const CX = 540;
const CY = 541.6;
const UNIT = 300; // SVG px per scene unit
const DEPTH = 0.15 * 600; // extrusion: 15% of the mark's height

// Default pass (seconds); played forward then backward = build, hold, rewind, loop.
const PASS = 6;
const FILL = 0.6; // faces stay translucent, like Pavilion3D's tinted planes, so the solid still reads as a form
const WHITE = new THREE.Color("#ffffff");

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2);
const span = (t: number, a: number, b: number) => ease(clamp01((t - a) / (b - a)));

/** Guide outline as an open polyline in scene units (first point repeated so trimming never draws a chord). */
function guidePoints(i: number): THREE.Vector3[] {
  const v = (x: number, y: number) => new THREE.Vector3((x - CX) / UNIT, -(y - CY) / UNIT, 0);
  if (i < CIRCLES.length) {
    const [cx, cy, r] = CIRCLES[i];
    return Array.from({ length: 161 }, (_, k) => {
      const a = (k / 160) * Math.PI * 2 - Math.PI / 2;
      return v(cx + r * Math.cos(a), cy + r * Math.sin(a));
    });
  }
  const [x, y, w, h] = RECTS[i - CIRCLES.length];
  // Subdivide edges so the trim advances smoothly along straight sides too
  const corners = [v(x, y), v(x + w, y), v(x + w, y + h), v(x, y + h), v(x, y)];
  const pts: THREE.Vector3[] = [];
  for (let c = 0; c < 4; c++)
    for (let k = 0; k < 40; k++) pts.push(corners[c].clone().lerp(corners[c + 1], k / 40));
  pts.push(corners[4]);
  return pts;
}

export function LogoMotion({
  className = "",
  pass = PASS,
}: {
  className?: string;
  /** Seconds for one build pass (the loader uses a short one). */
  pass?: number;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const baseRot = useRef({ x: 0.34, y: -0.5 });
  const hoverTilt = useRef({ x: 0, y: 0 });
  const dragging = useRef(false);
  const last = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.domElement.className = styles.canvas;
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const tilt = new THREE.Group();
    const spin = new THREE.Group();
    tilt.add(spin);
    scene.add(tilt);

    // Faces start clear and tint to translucent white; they always write depth so hidden edges drop out
    const faceMat = new THREE.MeshBasicMaterial({
      color: WHITE,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    // Fat lines (WebGL's own lines are always 1px) so the pink edges carry a bit more weight
    const edgeMat = new LineMaterial({ color: 0xffffff, linewidth: 1.2, transparent: true, opacity: 0 });
    const owned: { dispose(): void }[] = [faceMat, edgeMat];

    const svg = new SVGLoader().parse(
      `<svg xmlns="http://www.w3.org/2000/svg">${MARK.map((d) => `<path d="${d}"/>`).join("")}</svg>`
    );
    for (const path of svg.paths) {
      for (const shape of SVGLoader.createShapes(path)) {
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth: DEPTH,
          bevelEnabled: false,
          curveSegments: 24,
        });
        // SVG is y-down: move to the mark's centre, flip, scale to scene units, centre the depth
        geo.translate(-CX, -CY, -DEPTH / 2);
        geo.scale(1 / UNIT, -1 / UNIT, 1 / UNIT);
        const edges = new THREE.EdgesGeometry(geo, 20);
        const fat = new LineSegmentsGeometry().fromEdgesGeometry(edges);
        const lines = new LineSegments2(fat, edgeMat);
        lines.renderOrder = 1;
        spin.add(new THREE.Mesh(geo, faceMat), lines);
        owned.push(geo, edges, fat);
      }
    }

    // Dashed guides on the centre plane: a faint full set that never leaves (so the mark is
    // never empty), overlaid by a brighter set that trims in via drawRange
    const dashed = (opacity: number) =>
      new THREE.LineDashedMaterial({ color: WHITE, transparent: true, opacity, dashSize: 0.03, gapSize: 0.024 });
    const baseMat = dashed(0.2);
    const guideMat = dashed(0.6);
    owned.push(baseMat, guideMat);
    const addGuide = (i: number, mat: THREE.Material) => {
      const geo = new THREE.BufferGeometry().setFromPoints(guidePoints(i));
      const line = new THREE.Line(geo, mat);
      line.computeLineDistances();
      line.renderOrder = 1;
      spin.add(line);
      owned.push(geo);
      return geo;
    };
    const guides = ORDER.map((_, i) => {
      addGuide(i, baseMat);
      const geo = addGuide(i, guideMat);
      return { geo, count: geo.attributes.position.count };
    });

    const radius = new THREE.Box3()
      .setFromObject(spin)
      .getBoundingSphere(new THREE.Sphere()).radius;

    const resize = () => {
      const w = Math.max(1, stage.clientWidth);
      const h = Math.max(1, stage.clientHeight);
      renderer.setSize(w, h, false);
      edgeMat.resolution.set(w, h);
      camera.aspect = w / h;
      const fov = THREE.MathUtils.degToRad(camera.fov) / 2;
      const fit = Math.min(fov, Math.atan(Math.tan(fov) * camera.aspect));
      camera.position.set(0, 0, (radius / Math.sin(fit)) * 1.02);
      camera.updateProjectionMatrix();
    };

    /** t: 0 = faint guides only, 1 = guides traced + tinted solid. */
    const pose = (t: number) => {
      ORDER.forEach((slot, i) => {
        const a = 0.03 + slot * 0.026;
        guides[i].geo.setDrawRange(0, Math.round(guides[i].count * span(t, a, a + 0.16)));
      });
      edgeMat.opacity = span(t, 0.3, 0.45);
      const fill = span(t, 0.46, 0.62);
      faceMat.opacity = FILL * fill;
    };

    let raf = 0;
    let prev = 0;
    let clock = 0;
    let inView = false;
    const rot = { ...baseRot.current };

    const draw = (now: number) => {
      const dt = prev ? Math.min(50, now - prev) : 16;
      prev = now;
      if (!reduce) {
        clock += dt / 1000;
        if (!dragging.current) baseRot.current.y += dt * 0.00022;
      }
      const c = (clock / pass) % 2;
      pose(reduce ? 1 : c < 1 ? c : 2 - c);

      const k = reduce ? 1 : 0.1;
      rot.x += (baseRot.current.x + hoverTilt.current.x - rot.x) * k;
      rot.y += (baseRot.current.y + hoverTilt.current.y - rot.y) * k;
      tilt.rotation.x = rot.x;
      spin.rotation.y = rot.y;
      renderer.render(scene, camera);
      if (!reduce && inView) raf = requestAnimationFrame(draw);
    };

    resize();
    draw(0);
    const ro = new ResizeObserver(() => {
      resize();
      if (reduce || !inView) draw(prev);
    });
    ro.observe(stage);
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (inView && !reduce) {
        prev = 0;
        raf = requestAnimationFrame(draw);
      }
    });
    io.observe(stage);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      owned.forEach((o) => o.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [pass]);

  // Same feel as Pavilion3D: hover leans it, drag turns it
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragging.current) {
      const dy = (e.clientY - last.current.y) * 0.006;
      baseRot.current.x = Math.max(-0.75, Math.min(0.75, baseRot.current.x + dy));
      baseRot.current.y += (e.clientX - last.current.x) * 0.006;
      last.current = { x: e.clientX, y: e.clientY };
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    hoverTilt.current = {
      x: ((e.clientY - r.top) / r.height - 0.5) * 0.22,
      y: ((e.clientX - r.left) / r.width - 0.5) * 0.32,
    };
  };

  return (
    <div
      ref={stageRef}
      aria-hidden
      className={`${styles.stage} ${className}`}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        dragging.current = true;
        last.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerMove={onMove}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
      onPointerLeave={() => {
        dragging.current = false;
        hoverTilt.current = { x: 0, y: 0 };
      }}
    />
  );
}
