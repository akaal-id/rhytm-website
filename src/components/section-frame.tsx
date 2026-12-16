import type { ReactNode } from "react";
import styles from "./section-frame.module.css";

type Variant = "light" | "dark" | "cobalt";

type SectionFrameProps = {
  children: ReactNode;
  variant?: Variant;
  className?: string;
  innerClassName?: string;
};

/**
 * Bingkai section bersih dengan max-width terpusat, garis batas tipis,
 * dan soft shadow halus di sepanjang sisi kiri-kanan container.
 */
export function SectionFrame({
  children,
  variant = "light",
  className = "",
  innerClassName = "",
}: SectionFrameProps) {
  const outerTheme =
    variant === "dark"
      ? `on-photo ${styles.dark}`
      : variant === "cobalt"
        ? `on-cobalt ${styles.cobalt}`
        : styles.light;

  const innerSurface =
    variant === "dark"
      ? styles.innerDark
      : variant === "cobalt"
        ? styles.innerCobalt
        : styles.innerLight;

  return (
    <section className={`${styles.section} ${outerTheme} ${className}`}>
      <div className={`${styles.inner} ${innerSurface} ${innerClassName}`}>
        {children}
      </div>
    </section>
  );
}
