import { Reveal } from "@/components/reveal";
import styles from "./section-eyebrow.module.css";

type SectionEyebrowProps = {
  num?: string;
  label?: string;
  variant?: "light" | "dark" | "cobalt";
};

/**
 * Center-left eyebrow section-header band (or empty spacer band when num/label
 * are omitted) keeping the continuous 1360px vertical architectural rails intact.
 */
export function SectionEyebrow({
  num,
  label,
  variant = "light",
}: SectionEyebrowProps) {
  const outerClass =
    variant === "dark"
      ? `on-photo ${styles.dark}`
      : variant === "cobalt"
        ? `on-cobalt ${styles.cobalt}`
        : styles.light;

  const innerClass =
    variant === "dark"
      ? styles.innerDark
      : variant === "cobalt"
        ? styles.innerCobalt
        : styles.innerLight;

  const hasContent = Boolean(num || label);

  return (
    <div
      aria-hidden={!hasContent || undefined}
      className={`${styles.band} ${outerClass}`}
    >
      <div className={`${styles.inner} ${innerClass}`}>
        {hasContent && (
          <Reveal y={10} className={styles.row}>
            {num && <span className={`tnum label ${styles.num}`}>{num}</span>}
            {num && label && (
              <span aria-hidden className={styles.sep}>
                /
              </span>
            )}
            {label && <span className={`label ${styles.text}`}>{label}</span>}
          </Reveal>
        )}
      </div>
    </div>
  );
}
