"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { takt, type Project } from "@/lib/mock-data";
import styles from "./gallery.module.css";

type Props = { projects: Project[]; categories: readonly string[] };

export function Gallery({ projects, categories }: Props) {
  const router = useRouter();
  const param = useSearchParams().get("kategori");
  const active = param && categories.includes(param) ? param : "Semua";
  const options = ["Semua", ...categories];
  const visible =
    active === "Semua"
      ? projects
      : projects.filter((p) => p.category === active);

  const choose = (c: string) =>
    router.replace(
      c === "Semua" ? "/karya" : `/karya?kategori=${encodeURIComponent(c)}`,
      { scroll: false }
    );

  return (
    <>
      <div className={styles.toolbar}>
        <div
          role="group"
          aria-label="Filter kategori"
          className={styles.tabs}
        >
          {options.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={active === c}
              onClick={() => choose(c)}
              className={`label ${styles.tabBtn} ${
                active === c ? styles.tabBtnActive : ""
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <p className={`tnum label ${styles.count}`} aria-live="polite">
          {visible.length} proyek
        </p>
      </div>

      <div className={styles.grid}>
        {visible.map((p, i) => (
          <Link key={p.slug} href={`/karya/${p.slug}`} className={styles.card}>
            <div className={styles.media}>
              <Image
                src={p.coverImageUrl}
                alt={p.coverAlt}
                fill
                priority={i < 2}
                sizes="(min-width: 768px) 45vw, 100vw"
                className={styles.image}
              />
            </div>
            <div className={styles.cardMeta}>
              <h2 className={`display ${styles.cardTitle}`}>{p.title}</h2>
              <span className={`tnum label ${styles.cardTakt}`}>
                {takt(p.slug)}
              </span>
            </div>
            <p className={`tnum ${styles.cardSub}`}>
              {p.category} · {p.location} · {p.year}
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
