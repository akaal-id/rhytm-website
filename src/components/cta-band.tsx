import Link from "next/link";
import { Pavilion3D } from "@/components/pavilion-3d";
import { Reveal } from "@/components/reveal";
import styles from "./cta-band.module.css";
import { Chevron } from "@/components/chevron";

export function CtaBand({
  href = "/kontak",
  heading = "Tell us about the space you have in mind.",
}: {
  href?: string;
  heading?: string;
}) {
  return (
    <section className={`on-cobalt ${styles.section}`}>
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={styles.copyCol}>
            <Reveal>
              <h2 className={`display ${styles.heading}`}>{heading}</h2>
              <p className={styles.subtext}>
                Share your site location, approximate floor area, or spatial
                goals and we will follow up with next steps.
              </p>
            </Reveal>

            <Reveal delay={0.08} className={styles.ctaWrap}>
              <Link href={href} className={styles.ctaBtn}>
                <span>Request a Proposal</span>
                <Chevron />
              </Link>
            </Reveal>
          </div>

          <Reveal delay={0.12} y={16} className={styles.pavilion}>
            <Pavilion3D className={styles.pavilion} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
