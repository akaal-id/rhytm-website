import Link from "next/link";
import { Pavilion3D } from "@/components/pavilion-3d";
import { Reveal } from "@/components/reveal";
import styles from "./cta-band.module.css";
import { Chevron } from "@/components/chevron";

export function CtaBand({
  href = "/kontak",
  heading = "Tell us about the space you have in mind.",
  subtext = "Share your site location, approximate floor area, or spatial goals and we will follow up with next steps.",
  showModel = true,
  variant = "cobalt",
}: {
  href?: string;
  heading?: string;
  subtext?: string | null;
  showModel?: boolean;
  variant?: "cobalt" | "dark";
}) {
  const isDark = variant === "dark";
  return (
    <section
      className={`${isDark ? "on-photo" : "on-cobalt"} ${styles.section} ${
        isDark ? styles.sectionDark : ""
      }`}
    >
      <div className={`${styles.inner} ${isDark ? styles.innerDark : ""}`}>
        <div className={showModel ? styles.grid : styles.gridSingle}>
          <div className={showModel ? styles.copyCol : styles.copyColFull}>
            <Reveal>
              <h2 className={`display ${styles.heading}`}>{heading}</h2>
              {subtext && <p className={styles.subtext}>{subtext}</p>}
            </Reveal>

            <Reveal delay={0.08} className={styles.ctaWrap}>
              <Link
                href={href}
                className={`${styles.ctaBtn} ${isDark ? styles.ctaBtnDark : ""}`}
              >
                <span>Request a Proposal</span>
                <Chevron />
              </Link>
            </Reveal>
          </div>

          {showModel && (
            <Reveal delay={0.12} y={16} className={styles.pavilion}>
              <Pavilion3D className={styles.pavilion} />
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
