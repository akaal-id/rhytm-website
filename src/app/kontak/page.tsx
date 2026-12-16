import type { Metadata } from "next";
import { InquiryForm } from "@/components/inquiry-form";
import { PageTitle } from "@/components/page-title";
import { contact, getProject } from "@/lib/mock-data";
import styles from "./kontak.module.css";

export const metadata: Metadata = {
  title: "Kontak",
  description: "Minta penawaran atau hubungi Rhythm Atelier.",
};

export default async function KontakPage({
  searchParams,
}: {
  searchParams: Promise<{ proyek?: string; jenis?: string }>;
}) {
  const { proyek, jenis } = await searchParams;
  const project = proyek ? getProject(proyek) : undefined;
  const rows: [string, string, string?][] = [
    ["Email", contact.email, `mailto:${contact.email}`],
    ["WhatsApp", contact.whatsapp],
    ["Instagram", contact.instagram],
    ["Studio", contact.address],
  ];

  return (
    <main className={styles.pageMain}>
      <PageTitle>Kontak</PageTitle>
      <div className={styles.grid}>
        <section aria-labelledby="h-form" className={styles.formCol}>
          <h2 id="h-form" className={`display ${styles.formHeading}`}>
            Minta penawaran
          </h2>
          <p className={styles.formLead}>
            Empat isian singkat. Kami membalas lewat kontak yang Anda tulis.
          </p>
          <InquiryForm
            defaultType={project?.category ?? jenis}
            projectTitle={project?.title}
          />
        </section>
        <aside aria-label="Kontak studio" className={styles.asideCol}>
          <dl className={styles.infoList}>
            {rows.map(([k, v, href]) => (
              <div key={k} className={styles.infoRow}>
                <dt className={`label ${styles.infoLabel}`}>{k}</dt>
                <dd className={`tnum ${styles.infoValue}`}>
                  {href ? (
                    <a href={href} className={styles.infoLink}>
                      {v}
                    </a>
                  ) : (
                    v
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </main>
  );
}
