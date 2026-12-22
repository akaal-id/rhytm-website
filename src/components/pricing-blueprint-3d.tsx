"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import * as THREE from "three";
import {
  buildHouse,
  buildVilla,
  type Part,
  type PartRole,
} from "@/components/pavilion-3d";
import styles from "./pricing-blueprint-3d.module.css";

export type BlueprintPhase = "site" | "massing" | "full" | "technical";
export type ModelKind = "house" | "villa";

type BuiltModel = {
  parts: Part[];
  lines: number[];
};

const ACCENT_HEX = "#d72892";

export const MODEL_OPTIONS: {
  key: ModelKind;
  label: string;
  aspect: number;
}[] = [
  { key: "house", label: "House", aspect: 1.45 },
  { key: "villa", label: "Villa", aspect: 1.32 },
];

export const PHASE_OPTIONS: { key: BlueprintPhase; label: string }[] = [
  { key: "site", label: "Site" },
  { key: "massing", label: "Massing" },
  { key: "full", label: "3D" },
  { key: "technical", label: "Drawing" },
];

function resolveRole(part: Part): PartRole {
  if (part.role) return part.role;
  return part.strong ? "mass" : "detail";
}

/**
 * Perceptual scale relative to a fixed ground grid so 20 m² reads clearly
 * compact while 1,500 m² fills the drafting frame without clipping.
 */
function getAreaScale(area: number): { xz: number; y: number } {
  const safe = Math.max(20, Math.min(2000, area));
  const t = Math.pow(safe / 320, 0.3); // ~0.43 at 20 m², ~1.0 at 320 m², ~1.59 at 1,500 m²
  const xz = Math.max(0.42, Math.min(1.42, t * 0.92));
  const y = Math.max(0.58, Math.min(1.24, Math.pow(safe / 320, 0.16) * 0.96));
  return { xz, y };
}

function createGroundGrid(size = 2.6, divisions = 10): THREE.LineSegments {
  const half = size / 2;
  const step = size / divisions;
  const verts: number[] = [];
  for (let i = 0; i <= divisions; i++) {
    const p = -half + i * step;
    verts.push(p, 0, -half, p, 0, half);
    verts.push(-half, 0, p, half, 0, p);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  const mat = new THREE.LineBasicMaterial({
    color: "#ffffff",
    transparent: true,
    opacity: 0.08,
  });
  return new THREE.LineSegments(geo, mat);
}

function createFootprintDatum(w = 1.9, d = 1.4): THREE.LineLoop {
  const hw = w / 2;
  const hd = d / 2;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [-hw, 0.002, -hd, hw, 0.002, -hd, hw, 0.002, hd, -hw, 0.002, hd],
      3
    )
  );
  const mat = new THREE.LineBasicMaterial({
    color: ACCENT_HEX,
    transparent: true,
    opacity: 0.72,
  });
  return new THREE.LineLoop(geo, mat);
}

function createStratumSlice(): {
  group: THREE.Group;
  fillMat: THREE.MeshBasicMaterial;
  lineMat: THREE.LineBasicMaterial;
  setSize: (w: number, d: number) => void;
} {
  const group = new THREE.Group();
  const planeGeo = new THREE.PlaneGeometry(1, 1);
  planeGeo.rotateX(-Math.PI / 2);
  const fillMat = new THREE.MeshBasicMaterial({
    color: ACCENT_HEX,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(planeGeo, fillMat);

  const edgeGeo = new THREE.BufferGeometry();
  edgeGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5],
      3
    )
  );
  const lineMat = new THREE.LineBasicMaterial({
    color: ACCENT_HEX,
    transparent: true,
    opacity: 0,
  });
  const frame = new THREE.LineLoop(edgeGeo, lineMat);
  frame.renderOrder = 3;

  group.add(mesh, frame);
  group.visible = false;

  return {
    group,
    fillMat,
    lineMat,
    setSize(w: number, d: number) {
      mesh.scale.set(w, 1, d);
      frame.scale.set(w, 1, d);
    },
  };
}

function createVerticalTicks(): {
  group: THREE.LineSegments;
  mat: THREE.LineBasicMaterial;
} {
  const corners = [
    [-0.95, -0.7],
    [0.95, -0.7],
    [0.95, 0.7],
    [-0.95, 0.7],
  ];
  const verts: number[] = [];
  for (const [x, z] of corners) {
    verts.push(x, -0.45, z, x, 0.85, z);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  const mat = new THREE.LineBasicMaterial({
    color: ACCENT_HEX,
    transparent: true,
    opacity: 0,
  });
  const group = new THREE.LineSegments(geo, mat);
  group.renderOrder = 2;
  return { group, mat };
}

export function PricingBlueprint3D({
  area,
  phase,
  onPhaseChange,
  hoveredTierIndex = null,
  hoveredTierBillable = false,
  showPhaseTabs = true,
  className = "",
}: {
  area: number;
  phase: BlueprintPhase;
  onPhaseChange?: (phase: BlueprintPhase) => void;
  hoveredTierIndex?: number | null;
  hoveredTierBillable?: boolean;
  showPhaseTabs?: boolean;
  className?: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [viewMode, setViewMode] = useState<"persp" | "plan">("persp");
  const [modelKind, setModelKind] = useState<ModelKind>("house");

  const modelIndex = modelKind === "house" ? 0 : 1;
  const modelMeta = MODEL_OPTIONS[modelIndex];

  // Live props mirrored into refs for the animation loop without re-creating WebGL context
  const liveRef = useRef({
    area,
    modelIndex,
    phase,
    viewMode,
    hoveredTierIndex,
    hoveredTierBillable,
  });
  liveRef.current = {
    area,
    modelIndex,
    phase,
    viewMode,
    hoveredTierIndex,
    hoveredTierBillable,
  };

  const baseRot = useRef({ x: 0.36, y: -0.62 });
  const currentRot = useRef({ x: 0.36, y: -0.62 });
  const isDragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });

  // Approximate real-world W x D footprint derived from area and model aspect ratio
  const footprintLabel = useMemo(() => {
    const safeArea = Math.max(10, area);
    const width = Math.sqrt(safeArea * modelMeta.aspect);
    const depth = safeArea / width;
    return `${width.toFixed(1)} × ${depth.toFixed(1)} m`;
  }, [area, modelMeta.aspect]);

  const resetView = useCallback(() => {
    setViewMode("persp");
    baseRot.current = { x: 0.36, y: -0.62 };
  }, []);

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
      if (reduceMotion || !isDragging.current) return;
      const dx = e.clientX - lastPointer.current.x;
      const dy = e.clientY - lastPointer.current.y;
      lastPointer.current = { x: e.clientX, y: e.clientY };
      baseRot.current = {
        x: Math.max(0.08, Math.min(1.42, baseRot.current.x + dy * 0.006)),
        y: baseRot.current.y + dx * 0.006,
      };
    },
    [reduceMotion]
  );

  const onPointerUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  const onPointerLeave = useCallback(() => {
    isDragging.current = false;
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
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200);
    const tilt = new THREE.Group();
    const spin = new THREE.Group();
    tilt.add(spin);
    scene.add(tilt);

    const groundGrid = createGroundGrid(2.65, 10);
    groundGrid.position.y = -0.34;
    spin.add(groundGrid);

    const datumFrame = createFootprintDatum(1.9, 1.35);
    datumFrame.position.y = -0.335;
    spin.add(datumFrame);

    const verticalTicks = createVerticalTicks();
    spin.add(verticalTicks.group);

    const stratum = createStratumSlice();
    spin.add(stratum.group);

    const ownedGeos: THREE.BufferGeometry[] = [
      groundGrid.geometry,
      datumFrame.geometry,
      verticalTicks.group.geometry,
    ];
    const ownedMats: THREE.Material[] = [
      groundGrid.material as THREE.Material,
      datumFrame.material as THREE.Material,
      verticalTicks.mat,
      stratum.fillMat,
      stratum.lineMat,
    ];

    const whiteColor = new THREE.Color("#ffffff");
    const accentColor = new THREE.Color(ACCENT_HEX);

    const buildModelEntry = (data: BuiltModel) => {
      const plinthLine = new THREE.LineBasicMaterial({
        color: "#ffffff",
        transparent: true,
        opacity: 0.72,
      });
      const massLine = new THREE.LineBasicMaterial({
        color: "#ffffff",
        transparent: true,
        opacity: 0.92,
      });
      const detailLine = new THREE.LineBasicMaterial({
        color: "#ffffff",
        transparent: true,
        opacity: 0.48,
      });
      const plinthFill = new THREE.MeshBasicMaterial({
        color: "#ffffff",
        transparent: true,
        opacity: 0.09,
        side: THREE.DoubleSide,
        depthWrite: true,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      });
      const massFill = new THREE.MeshBasicMaterial({
        color: "#ffffff",
        transparent: true,
        opacity: 0.065,
        side: THREE.DoubleSide,
        depthWrite: true,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      });
      const detailFill = new THREE.MeshBasicMaterial({
        color: "#ffffff",
        transparent: true,
        opacity: 0.045,
        side: THREE.DoubleSide,
        depthWrite: true,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      });

      const mats = [
        plinthLine,
        massLine,
        detailLine,
        plinthFill,
        massFill,
        detailFill,
      ];
      ownedMats.push(...mats);

      const inner = new THREE.Group();
      for (const p of data.parts) {
        const role = resolveRole(p);
        const fillMat =
          role === "plinth" ? plinthFill : role === "mass" ? massFill : detailFill;
        const lineMat =
          role === "plinth" ? plinthLine : role === "mass" ? massLine : detailLine;

        if (p.fill) {
          inner.add(new THREE.Mesh(p.geo, fillMat));
        }
        const edges = new THREE.EdgesGeometry(p.geo, 15);
        const seg = new THREE.LineSegments(edges, lineMat);
        seg.renderOrder = role === "mass" ? 2 : 1;
        inner.add(seg);
        ownedGeos.push(p.geo, edges);
      }

      if (data.lines.length > 0) {
        const detailGeo = new THREE.BufferGeometry();
        detailGeo.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(data.lines, 3)
        );
        const detailSeg = new THREE.LineSegments(detailGeo, detailLine);
        detailSeg.renderOrder = 1;
        inner.add(detailSeg);
        ownedGeos.push(detailGeo);
      }

      // Normalize to unit sphere & anchor base cleanly to ground grid plane (y = -0.34)
      const box3 = new THREE.Box3().setFromObject(inner);
      const center = box3.getCenter(new THREE.Vector3());
      const sphere = box3.getBoundingSphere(new THREE.Sphere());
      const normScale = 1 / sphere.radius;
      const minYAfter = (box3.min.y - center.y) * normScale;

      inner.children.forEach((child) => {
        child.position.x -= center.x;
        child.position.z -= center.z;
        child.position.y -= center.y;
      });
      inner.scale.setScalar(normScale);
      inner.position.y = -0.34 - minYAfter;

      const size = box3.getSize(new THREE.Vector3()).multiplyScalar(normScale);

      const holder = new THREE.Group();
      holder.add(inner);
      spin.add(holder);

      return {
        holder,
        height: size.y,
        width: size.x,
        depth: size.z,
        plinthLine,
        massLine,
        detailLine,
        plinthFill,
        massFill,
        detailFill,
      };
    };

    const models = [
      buildModelEntry(buildHouse()),
      buildModelEntry(buildVilla()),
    ];

    const weights: number[] = models.map((_, i) =>
      i === liveRef.current.modelIndex ? 1 : 0
    );
    const initialScale = getAreaScale(liveRef.current.area);
    let currentScaleXZ = initialScale.xz;
    let currentScaleY = initialScale.y;
    let phaseMass = 1;
    let phaseDetail = 1;
    let phaseTech = 0;
    let stratumAlpha = 0;
    let stratumY = 0;

    const resize = () => {
      const { width, height } = stage.getBoundingClientRect();
      const w = Math.max(1, width);
      const h = Math.max(1, height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const fov = THREE.MathUtils.degToRad(camera.fov) / 2;
      const fit = Math.min(fov, Math.atan(Math.tan(fov) * camera.aspect));
      camera.position.set(0, 0.22, (1.42 / Math.sin(fit)) * 1.05);
      camera.lookAt(0, -0.02, 0);
      camera.updateProjectionMatrix();
    };

    const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
    let lastTime = 0;
    let inView = false;
    let raf = 0;

    const draw = (time: number) => {
      const dt = lastTime ? Math.min(50, time - lastTime) : 16;
      lastTime = time;
      const state = liveRef.current;
      const k = reduceMotion ? 1 : Math.min(1, dt * 0.008);

      // Slow ambient orbit in perspective mode only
      if (!reduceMotion && !isDragging.current && state.viewMode === "persp") {
        baseRot.current.y += dt * 0.00018;
      }

      // Target camera pitch (plan view swings overhead smoothly)
      const targetX = state.viewMode === "plan" ? 1.38 : baseRot.current.x;
      const targetY =
        state.viewMode === "plan" ? baseRot.current.y * 0.25 : baseRot.current.y;

      currentRot.current.x = lerp(currentRot.current.x, targetX, reduceMotion ? 1 : 0.09);
      currentRot.current.y = lerp(currentRot.current.y, targetY, reduceMotion ? 1 : 0.09);
      tilt.rotation.x = currentRot.current.x;
      spin.rotation.y = currentRot.current.y;

      // Target phase layers
      const targetMass = state.phase === "site" ? 0 : 1;
      const targetDetail =
        state.phase === "full" || state.phase === "technical" ? 1 : 0;
      const targetTech = state.phase === "technical" ? 1 : 0;

      phaseMass = lerp(phaseMass, targetMass, k);
      phaseDetail = lerp(phaseDetail, targetDetail, k);
      phaseTech = lerp(phaseTech, targetTech, k);

      // Scale the building smoothly with floor area against the fixed ground grid
      const targetScale = getAreaScale(state.area);
      currentScaleXZ = lerp(currentScaleXZ, targetScale.xz, k);
      currentScaleY = lerp(currentScaleY, targetScale.y, k);

      let activeW = 1.5;
      let activeD = 1.1;
      let activeH = 0.8;

      for (let i = 0; i < models.length; i++) {
        const md = models[i];
        const targetW = i === state.modelIndex ? 1 : 0;
        weights[i] = lerp(
          weights[i],
          targetW,
          reduceMotion ? 1 : Math.min(1, dt * 0.008)
        );
        const a = weights[i];

        if (a <= 0.002) {
          md.holder.visible = false;
          continue;
        }
        md.holder.visible = true;

        const fadeScale = 0.94 + 0.06 * a;
        const sxz = currentScaleXZ * fadeScale;
        const sy = currentScaleY * fadeScale;
        md.holder.scale.set(sxz, sy, sxz);
        // Keep the ground plane anchored at y = -0.34 when Y scales
        md.holder.position.y = -0.34 * (1 - sy);

        md.plinthLine.opacity = (0.68 + 0.2 * phaseTech) * a;
        md.massLine.opacity = (0.92 * phaseMass) * a;
        md.detailLine.opacity = (0.5 * phaseDetail) * a;

        md.plinthFill.opacity = (0.095 - 0.03 * phaseTech) * a;
        md.massFill.opacity = (0.075 * phaseMass - 0.025 * phaseTech) * a;
        md.detailFill.opacity = (0.045 * phaseDetail) * a;

        // Only write depth when solidly visible so hidden lines work cleanly
        const solid = a > 0.92;
        md.plinthFill.depthWrite = solid;
        md.massFill.depthWrite = solid && phaseMass > 0.8;
        md.detailFill.depthWrite = solid && phaseDetail > 0.8;

        // Blend strong edges toward Rhytm magenta in Drawing (technical) mode
        md.massLine.color.copy(whiteColor).lerp(accentColor, phaseTech);
        md.plinthLine.color.copy(whiteColor).lerp(accentColor, phaseTech * 0.45);

        if (i === state.modelIndex) {
          activeW = md.width * sxz;
          activeD = md.depth * sxz;
          activeH = md.height * sy;
        }
      }

      // Scale datum footprint smoothly to hug active building
      datumFrame.scale.set(
        lerp(datumFrame.scale.x, (activeW + 0.14) / 1.9, k),
        1,
        lerp(datumFrame.scale.z, (activeD + 0.14) / 1.35, k)
      );
      (datumFrame.material as THREE.LineBasicMaterial).opacity =
        state.phase === "site" ? 0.95 : state.phase === "technical" ? 0.85 : 0.4;

      verticalTicks.mat.opacity = phaseTech * 0.55;
      verticalTicks.group.scale.set(
        datumFrame.scale.x,
        1,
        datumFrame.scale.z
      );

      (groundGrid.material as THREE.LineBasicMaterial).opacity =
        state.phase === "site" ? 0.17 : state.phase === "technical" ? 0.15 : 0.08;

      // Progressive Tier X-Ray Stratum slice
      const hasHover = state.hoveredTierIndex !== null;
      const targetStratumAlpha = hasHover ? 1 : 0;
      stratumAlpha = lerp(stratumAlpha, targetStratumAlpha, k);

      if (stratumAlpha > 0.005) {
        stratum.group.visible = true;
        const idx = state.hoveredTierIndex ?? 0;
        const levelFrac = 0.12 + (idx / 4) * 0.78;
        const targetY = -0.34 + activeH * levelFrac;
        stratumY = lerp(stratumY, targetY, reduceMotion ? 1 : 0.14);
        stratum.group.position.y = stratumY;
        stratum.setSize(activeW + 0.24, activeD + 0.24);

        const isActive = state.hoveredTierBillable;
        stratum.fillMat.color.copy(isActive ? accentColor : whiteColor);
        stratum.lineMat.color.copy(isActive ? accentColor : whiteColor);
        stratum.fillMat.opacity = (isActive ? 0.16 : 0.05) * stratumAlpha;
        stratum.lineMat.opacity = (isActive ? 0.95 : 0.45) * stratumAlpha;
      } else {
        stratum.group.visible = false;
      }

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
      ownedGeos.forEach((g) => g.dispose());
      ownedMats.forEach((m) => m.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reduceMotion]);

  return (
    <div className={`${styles.wrapper} ${className}`}>
      {/* Minimal Architectural Viewport HUD — Top */}
      <div className={styles.hudTop}>
        <div
          role="group"
          aria-label="Choose 3D building skeleton"
          className={styles.hudIdentity}
        >
          {MODEL_OPTIONS.map((opt) => {
            const active = modelKind === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                aria-pressed={active}
                onClick={() => setModelKind(opt.key)}
                className={`label ${styles.hudBtn} ${
                  active ? styles.hudBtnActive : ""
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className={styles.hudControls}>
          <button
            type="button"
            onClick={() =>
              setViewMode((v) => (v === "persp" ? "plan" : "persp"))
            }
            className={`label ${styles.hudBtn} ${
              viewMode === "plan" ? styles.hudBtnActive : ""
            }`}
          >
            {viewMode === "plan" ? "Persp" : "Plan"}
          </button>
          <button
            type="button"
            onClick={resetView}
            className={`label ${styles.hudBtn}`}
          >
            Reset
          </button>
        </div>
      </div>

      {/* Interactive 3D Stage */}
      <div
        ref={stageRef}
        role="img"
        aria-label={`Interactive 3D architectural wireframe for ${modelMeta.label}, scaled to ${Math.round(
          area
        )} square meters`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerLeave}
        className={styles.stage}
      />

      {/* Minimal Architectural Viewport HUD — Bottom */}
      <div className={styles.hudBottom}>
        <span className={`tnum label ${styles.hudDim}`}>
          {footprintLabel}
        </span>

        {showPhaseTabs && onPhaseChange && (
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
                  onClick={() => onPhaseChange(opt.key)}
                  className={`label ${styles.phaseBtn} ${
                    active ? styles.phaseBtnActive : ""
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
