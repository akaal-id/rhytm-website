import type { Metadata } from "next";
import { PricingSimulator } from "@/components/pricing-simulator";
import { SectionFrame } from "@/components/section-frame";
import styles from "./pricing.module.css";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Tiered architectural and interior design fee calculator by Rhythm Atelier.",
};

export default function PricingPage() {
  return (
    <main className={styles.page}>
      <SectionFrame variant="dark" className={styles.frame}>
        <PricingSimulator />
      </SectionFrame>
    </main>
  );
}
