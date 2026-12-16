import { Suspense } from "react";
import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { Gallery } from "@/components/gallery";
import { PageTitle } from "@/components/page-title";
import { categories, projects } from "@/lib/mock-data";
import styles from "./karya.module.css";

export const metadata: Metadata = {
  title: "Karya",
  description: "Rumah, ruang komersial, dan interior karya Rhythm Atelier.",
};

export default function KaryaPage() {
  return (
    <main>
      <div className={styles.pageContainer}>
        <PageTitle>Karya</PageTitle>
        <p className={styles.intro}>
          Rumah, ruang komersial, dan interior. Tiap proyek bernomor takt, urut
          dari yang terbaru.
        </p>
        <div className={styles.galleryWrap}>
          <Suspense>
            <Gallery projects={projects} categories={categories} />
          </Suspense>
        </div>
      </div>
      <CtaBand />
    </main>
  );
}
