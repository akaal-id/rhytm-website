import type { ReactNode } from "react";
import styles from "./page-title.module.css";

/** Clean editorial page headline without staff lines. */
export function PageTitle({
  children,
  variant = "light",
}: {
  children: ReactNode;
  variant?: "light" | "dark";
}) {
  return (
    <h1
      className={`display rise ${styles.title} ${
        variant === "dark" ? styles.dark : ""
      }`}
    >
      {children}
    </h1>
  );
}
