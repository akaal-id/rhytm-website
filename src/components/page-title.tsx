import { Staff } from "@/components/staff";
import styles from "./page-title.module.css";

/** Judul halaman yang bertumpu pada paranada. */
export function PageTitle({ children }: { children: string }) {
  return (
    <Staff>
      <h1 className={`display rise ${styles.title}`}>{children}</h1>
    </Staff>
  );
}
