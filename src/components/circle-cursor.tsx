"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./circle-cursor.module.css";

/** Return this from `labelFor` to show a rotate icon instead of text. */
export const ROTATE = "@rotate";

const RotateIcon = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    {/* Cube */}
    <path d="M12 6.5l4 2.2v4.6l-4 2.2-4-2.2V8.7z" />
    <path d="M8 8.7l4 2.2 4-2.2M12 10.9v4.6" />
    {/* Orbit arrow around it */}
    <path d="M18.5 9.6c2 .8 3.3 1.9 3.3 3.1 0 2.5-4.4 4.5-9.8 4.5S2.2 15.2 2.2 12.7c0-1.2 1.3-2.3 3.3-3.1" />
    <path d="M14.6 15.4l-2.4 1.8 2.4 1.8" />
  </svg>
);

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
      <span className={`label ${styles.cursorLabel}`}>
        {shown === ROTATE ? <RotateIcon /> : shown}
      </span>
    </motion.div>,
    document.body
  );
}
