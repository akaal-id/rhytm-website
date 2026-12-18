"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./circle-cursor.module.css";

/**
 * Circle cursor that trails the mouse. `labelFor` picks the text for whatever
 * is under the pointer; null hides the circle there.
 */
export function CircleCursor({
  active = true,
  labelFor,
}: {
  active?: boolean;
  labelFor: (target: Element) => string | null;
}) {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 380, damping: 32, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 380, damping: 32, mass: 0.6 });

  useEffect(() => {
    // Mouse/trackpad only; touch users never see a trailing cursor.
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    setEnabled(true);
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setLabel(labelFor(e.target as Element));
    };
    const leave = () => setLabel(null);
    addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [x, y, labelFor]);

  // Keep the last text while scaling out so it doesn't blank mid-animation
  const [shown, setShown] = useState("");
  useEffect(() => {
    if (label) setShown(label);
  }, [label]);

  if (!enabled) return null;

  // Portal: a transformed ancestor would otherwise break position: fixed
  return createPortal(
    <motion.div
      aria-hidden
      style={{ x: sx, y: sy }}
      className={`${styles.cursor} ${active && label ? styles.cursorOn : ""}`}
    >
      <span className={`label ${styles.cursorLabel}`}>{shown}</span>
    </motion.div>,
    document.body
  );
}
