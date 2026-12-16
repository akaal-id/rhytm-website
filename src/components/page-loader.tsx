"use client";

import { useEffect, useState } from "react";
import { Pavilion3D } from "@/components/pavilion-3d";
import styles from "./page-loader.module.css";

/**
 * Layar pemuat awal sederhana: latar hitam kosong dengan ilustrasi paviliun 3D di tengah.
 * Menggunakan transisi CSS murni agar 100% aman terhadap SSR hydration.
 */
export function PageLoader() {
  const [phase, setPhase] = useState<"show" | "fade" | "done">("show");

  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const holdMs = reduce ? 120 : 950;
    const fadeMs = reduce ? 150 : 500;

    const t1 = window.setTimeout(() => setPhase("fade"), holdMs);
    const t2 = window.setTimeout(() => setPhase("done"), holdMs + fadeMs);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden
      className={`${styles.loader} ${
        phase === "fade" ? styles.loaderHidden : styles.loaderVisible
      }`}
    >
      <div className={styles.illustration}>
        <Pavilion3D className={styles.pavilion} />
      </div>
    </div>
  );
}
