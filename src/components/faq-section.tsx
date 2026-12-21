"use client";

import { useState, type FormEvent } from "react";
import { Pavilion3D } from "@/components/pavilion-3d";
import { Reveal } from "@/components/reveal";
import { SectionFrame } from "@/components/section-frame";
import styles from "./faq-section.module.css";
import { Chevron } from "@/components/chevron";

const faqs = [
  {
    q: "What types of projects does Rhythm Atelier take on?",
    a: "We design private residences, boutique commercial spaces (cafes, hospitality, studios, and offices), and standalone interior architecture. We work on both new builds and thoughtful renovations.",
  },
  {
    q: "How early should we reach out before building?",
    a: "Ideally before finalizing land purchase or major structural decisions. Reaching out early allows us to evaluate sun orientation, site contours, zoning limits, and realistic budget alignment from day one.",
  },
  {
    q: "How long does the design process typically take?",
    a: "A private residence usually takes 3 to 5 months from initial brief through schematic design and detailed construction drawings. Smaller interior commissions typically take 6 to 10 weeks.",
  },
  {
    q: "Do you handle construction supervision as well?",
    a: "Yes. While we focus on architecture and interior design rather than acting as the general contractor, we remain actively involved through periodic site visits, contractor coordination, and material mockup reviews.",
  },
  {
    q: "Do you work outside Bandung?",
    a: "Yes. Although our studio is based in Bandung, we take on selected residential and commercial commissions across Java, Bali, and other regions in Indonesia.",
  },
];

/** Questions slide: the FAQ on its own. */
export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <SectionFrame variant="dark">
      <div className={styles.header}>
        <Reveal>
          <h2 className={`display ${styles.heading}`}>
            <em>Questions,</em> answered.
          </h2>
        </Reveal>
      </div>

      <div className={styles.grid}>
        <div className={styles.faqCol}>
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className={`${styles.faqItem} ${
                  isOpen ? styles.faqItemOpen : ""
                }`}
              >
                <span
                  aria-hidden
                  className={`${styles.activeBar} ${
                    isOpen ? styles.activeBarVisible : ""
                  }`}
                />

                <Reveal delay={idx * 0.05} y={14}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className={styles.faqBtn}
                  >
                    <div className={styles.faqQuestionWrap}>
                      <span
                        className={`tnum ${styles.faqNum} ${
                          isOpen ? styles.faqNumOpen : ""
                        }`}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`display ${styles.faqQuestion} ${
                          isOpen ? styles.faqQuestionOpen : ""
                        }`}
                      >
                        {item.q}
                      </span>
                    </div>

                    <svg
                      viewBox="0 0 16 16"
                      aria-hidden
                      className={`${styles.faqPlus} ${
                        isOpen ? styles.faqPlusOpen : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    >
                      <path d="M8 2v12M2 8h12" />
                    </svg>
                  </button>

                  <div
                    className={`${styles.faqAnswerGrid} ${
                      isOpen ? styles.faqAnswerGridOpen : ""
                    }`}
                  >
                    <div className={styles.faqAnswerOverflow}>
                      <div className={styles.faqAnswerInner}>
                        <span aria-hidden className={styles.faqSpacer} />
                        <p className={styles.faqAnswer}>{item.a}</p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              </div>
            );
          })}
        </div>
      </div>
    </SectionFrame>
  );
}

/** Closing call to action: pavilion, invitation and email form. */
export function CtaSection() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail("");
  };

  return (
    <SectionFrame variant="dark">
      <div className={styles.ctaGrid}>
        <div className={styles.illustrationWrap}>
          <Reveal className="w-full">
            <Pavilion3D className={styles.pavilion} />
          </Reveal>
        </div>

        <div className={styles.ctaWrap}>
          <Reveal delay={0.08}>
            <h2 className={`display ${styles.ctaHeading}`}>
              Tell us about the space you have in mind.
            </h2>
            <p className={styles.ctaBody}>
              Leave your email and we will follow up to discuss your site,
              timeline, and project scope.
            </p>
          </Reveal>

          <Reveal delay={0.14} className={styles.formWrap}>
            {submitted ? (
              <div className={styles.sentBox}>
                <p className={styles.sentTitle}>
                  Thank you — we will be in touch shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className={styles.sentReset}
                >
                  Send another email
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className={styles.form}>
                <label htmlFor="cta-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="cta-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className={styles.emailInput}
                />
                <button type="submit" className={styles.submitBtn}>
                  <span>Send</span>
                  <Chevron />
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </SectionFrame>
  );
}
