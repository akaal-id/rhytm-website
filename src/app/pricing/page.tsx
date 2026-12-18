import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { PageTitle } from "@/components/page-title";
import { PricingSimulator } from "@/components/pricing-simulator";
import { Reveal } from "@/components/reveal";
import { SectionEyebrow } from "@/components/section-eyebrow";
import { SectionFrame } from "@/components/section-frame";
import styles from "./pricing.module.css";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Tiered architectural and interior design fee instrument by Rhythm Atelier.",
};

export default function PricingPage() {
  return (
    <main>
      <SectionFrame>
        <div className={styles.headerBlock}>
          <div className={styles.headerMain}>
            <PageTitle>
              Tiered <em>pricing</em>
            </PageTitle>
          </div>
          <Reveal delay={0.08} className={styles.headerSide}>
            <p className={`display ${styles.lead}`}>
              <em>The larger the footprint,</em> the lower the effective rate
              per m².
            </p>
            <p className={styles.sub}>
              Applies equally to Design Only and the design fee portion of
              Design + Build. Every bracket is calculated at its own rate.
            </p>
          </Reveal>
        </div>
      </SectionFrame>

      <PricingSimulator />

      <SectionEyebrow num="03" label="Collaborate" variant="cobalt" />

      <CtaBand />

      <SectionEyebrow variant="cobalt" />
    </main>
  );
}
