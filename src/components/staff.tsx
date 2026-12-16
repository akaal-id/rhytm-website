import styles from "./staff.module.css";

/** Empat garis paranada. `light` untuk di atas foto. */
export function Staff({
  light = false,
  children,
}: {
  light?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className={`${styles.staff} ${light ? styles.staffLight : ""}`}>
      {[0, 1, 2, 3].map((i) => (
        <i
          key={i}
          className={styles.line}
          style={{ "--i": i } as React.CSSProperties}
          aria-hidden
        />
      ))}
      {children}
    </div>
  );
}
