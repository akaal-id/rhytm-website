"use client";

import Image from "next/image";
import { Parallax } from "@/components/parallax";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Reveal } from "@/components/reveal";
import { takt, type Project } from "@/lib/mock-data";
import styles from "./gallery.module.css";

const LEGACY_CATEGORY: Record<string, string> = {
  Rumah: "Residential",
  Komersial: "Commercial",
};

type Props = { projects: Project[]; categories: readonly string[] };

export function Gallery({ projects, categories }: Props) {
  const router = useRouter();
  const rawParam = useSearchParams().get("kategori");
  const param = rawParam ? (LEGACY_CATEGORY[rawParam] ?? rawParam) : null;
  const active = param && categories.includes(param) ? param : "All";
  const options = ["All", ...categories];
  const visible =
    active === "All"
      ? projects
      : projects.filter((p) => p.category === active);

  const choose = (c: string) =>
    router.replace(
      c === "All" ? "/karya" : `/karya?kategori=${encodeURIComponent(c)}`,
      { scroll: false }
    );

  return (
    <>
      <Reveal>
        <div className={styles.toolbar}>
          <div
            role="group"
            aria-label="Filter by category"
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
            {visible.length} {visible.length === 1 ? "project" : "projects"}
          </p>
        </div>
      </Reveal>

      <div className={styles.grid}>
        {visible.map((p, i) => (
          <Reveal key={p.slug} delay={(i % 2) * 0.08} y={16}>
            <Link href={`/karya/${p.slug}`} className={styles.card}>
              <div className={styles.media}>
                <Parallax>
                  <Image
                    src={p.coverImageUrl}
                    alt={p.coverAlt}
                    fill
                    priority={i < 2}
                    sizes="(min-width: 768px) 45vw, 100vw"
                    className={styles.image}
                  />
                </Parallax>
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
          </Reveal>
        ))}
      </div>
    </>
  );
}
