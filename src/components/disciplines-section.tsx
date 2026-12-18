"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Reveal } from "@/components/reveal";
import { SectionFrame } from "@/components/section-frame";
import styles from "./disciplines-section.module.css";

export type DisciplineCardData = {
  title: string;
  href: string;
  desc: string;
  plateUrl: string;
  plateAlt: string;
};

export type DisciplineTabData = {
  id: "architecture" | "interior";
  label: string;
  cards: DisciplineCardData[];
};

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function DisciplinesSection({
  disciplines,
}: {
  disciplines: DisciplineTabData[];
}) {
  const [activeId, setActiveId] = useState<"architecture" | "interior">(
    disciplines[0]?.id ?? "architecture"
  );
  const current =
    disciplines.find((d) => d.id === activeId) ?? disciplines[0];

  if (!current) return null;

  return (
    <SectionFrame>
      <div className={styles.header}>
        <Reveal>
          <h2 className={`display ${styles.title}`}>
            Spaces <em>we design</em>
          </h2>
        </Reveal>
      </div>

      <div className={styles.tabBar}>
        <div
          role="tablist"
          aria-label="Design disciplines"
          className={styles.tabList}
        >
          {disciplines.map((d) => {
            const isSelected = d.id === current.id;
            return (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveId(d.id)}
                className={`label ${styles.tabBtn} ${
                  isSelected ? styles.tabBtnActive : ""
                }`}
              >
                {d.label}
              </button>
            );
          })}
        </div>
      </div>

      <Reveal y={16}>
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            role="tabpanel"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.32, ease: EXPO }}
            className={styles.grid}
          >
            {current.cards.map((item) => (
              <Link
                key={`${current.id}-${item.title}`}
                href={item.href}
                className={styles.card}
              >
                <div className={styles.cardMedia}>
                  <Image
                    src={item.plateUrl}
                    alt={item.plateAlt}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className={styles.cardImage}
                  />
                </div>

                <div className={styles.cardBody}>
                  <div className={styles.cardTitleRow}>
                    <h3 className={`display ${styles.cardTitle}`}>
                      {item.title}
                    </h3>
                    <span aria-hidden className={styles.cardArrow}>
                      →
                    </span>
                  </div>
                  <p className={styles.cardDesc}>{item.desc}</p>
                </div>
              </Link>
            ))}
          </motion.div>
        </AnimatePresence>
      </Reveal>
    </SectionFrame>
  );
}
