"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef, type ReactNode } from "react";
import styles from "./parallax.module.css";

/**
 * Scroll parallax for a `fill` image: fills the nearest positioned parent,
 * clips, and drifts an oversized layer against the scroll.
 */
export function Parallax({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    reduce ? ["0%", "0%"] : ["-8%", "8%"]
  );

  return (
    <div ref={ref} className={styles.frame}>
      <motion.div style={{ y }} className={styles.layer}>
        {children}
      </motion.div>
    </div>
  );
}
