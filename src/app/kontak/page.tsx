import type { Metadata } from "next";
import { InquiryForm } from "@/components/inquiry-form";
import { PageTitle } from "@/components/page-title";
import { Reveal } from "@/components/reveal";
import { SectionEyebrow } from "@/components/section-eyebrow";
import { SectionFrame } from "@/components/section-frame";
import { contact, getProject } from "@/lib/mock-data";
import styles from "./kontak.module.css";

export const metadata: Metadata = {
  title: "Contact",
  description: "Request a proposal or get in touch with Rhythm Atelier.",
};

export default async function KontakPage({
  searchParams,
}: {
  searchParams: Promise<{ proyek?: string; jenis?: string }>;
}) {
  const { proyek, jenis } = await searchParams;
  const project = proyek ? getProject(proyek) : undefined;
  const legacyTypeMap: Record<string, string> = {
    Rumah: "Residential",
    Komersial: "Commercial",
  };
  const resolvedType =
    project?.category ?? (jenis ? (legacyTypeMap[jenis] ?? jenis) : undefined);

  const rows: [string, string, string?][] = [
    ["Email", contact.email, `mailto:${contact.email}`],
    ["WhatsApp", contact.whatsapp],
    ["Instagram", contact.instagram],
    ["Studio", contact.address],
  ];

  return (
    <main>
      <SectionFrame>
        <div className={styles.headerBlock}>
          <PageTitle>
            Get in <em>touch</em>
          </PageTitle>
        </div>
      </SectionFrame>

      <SectionEyebrow num="01" label="Brief" />

      <SectionFrame>
        <div className={styles.grid}>
          <div aria-labelledby="h-form" className={styles.formCol}>
            <Reveal>
              <h2 id="h-form" className={`display ${styles.formHeading}`}>
                Request a <em>proposal</em>
              </h2>
              <p className={styles.formLead}>
                Four brief details. We will reply through the contact
                information you share.
              </p>
              <InquiryForm
                defaultType={resolvedType}
                projectTitle={project?.title}
              />
            </Reveal>
          </div>

          <aside aria-label="Studio contact details" className={styles.asideCol}>
            <Reveal delay={0.08}>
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
            </Reveal>
          </aside>
        </div>
      </SectionFrame>

      <SectionEyebrow />
    </main>
  );
}
