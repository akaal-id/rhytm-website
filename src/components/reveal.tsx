"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
};

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Animasi fade-in halus untuk isi konten saat masuk ke area pandang (on seen).
 */
export function Reveal({
  children,
  delay = 0,
  y = 20,
  className = "",
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -72px 0px" }}
      transition={{ duration: 0.75, delay, ease: EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
