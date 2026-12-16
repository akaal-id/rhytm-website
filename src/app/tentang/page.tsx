import type { Metadata } from "next";
import Image from "next/image";
import { CtaBand } from "@/components/cta-band";
import { PageTitle } from "@/components/page-title";
import { about, featuredProject } from "@/lib/mock-data";
import styles from "./tentang.module.css";

export const metadata: Metadata = {
  title: "Tentang",
  description: about.profile,
};

export default function TentangPage() {
  return (
    <main>
      <div className={styles.heroWrap}>
        <PageTitle>Tentang</PageTitle>
        <p className={`display ${styles.lead}`}>{about.profile}</p>
      </div>

      {featuredProject && (
        <div className={styles.heroImageWrap}>
          <Image
            src={featuredProject.images[1].url}
            alt={featuredProject.images[1].alt}
            fill
            sizes="100vw"
            className={styles.heroImage}
          />
        </div>
      )}

      <section className={styles.philosophySection}>
        <h2 className={`display ${styles.sectionHeading}`}>Cara kami bekerja</h2>
        <ol className={styles.philosophyList}>
          {about.philosophy.map((f, i) => (
            <li key={f.title} className={styles.philosophyRow}>
              <span className={`tnum label ${styles.philosophyIndex}`}>
                T.0{i + 1}
              </span>
              <h3 className={`display ${styles.philosophyTitle}`}>{f.title}</h3>
              <p className={styles.philosophyText}>{f.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.teamSection}>
        <h2 className={`display ${styles.sectionHeading}`}>Tim</h2>
        <ul className={styles.teamList}>
          {about.team.map((m) => (
            <li key={m.name} className={styles.teamRow}>
              <span className={`display ${styles.teamName}`}>{m.name}</span>
              <span className={styles.teamRole}>{m.role}</span>
            </li>
          ))}
        </ul>
        <p className={styles.teamNote}>
          Nama tim di atas adalah contoh. Ganti dengan tim sebenarnya.
        </p>
      </section>

      <CtaBand heading="Mari mulai dari percakapan." />
    </main>
  );
}
