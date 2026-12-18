import type { ReactNode } from "react";
import styles from "./page-title.module.css";

/** Clean editorial page headline without staff lines. */
export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className={`display rise ${styles.title}`}>{children}</h1>;
}
