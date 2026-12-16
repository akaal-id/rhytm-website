import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { contact, studio } from "@/lib/mock-data";
import styles from "./site-footer.module.css";

const studioLinks = [
  { href: "/karya", label: "Selected Works" },
  { href: "/tentang", label: "About the Studio" },
  { href: "/kontak", label: "Contact" },
  { href: "/kontak", label: "Request a Proposal" },
];

const disciplineLinks = [
  { href: "/karya?kategori=Rumah", label: "Residential" },
  { href: "/karya?kategori=Komersial", label: "Commercial" },
  { href: "/karya?kategori=Interior", label: "Interior" },
];

export function SiteFooter() {
  return (
    <footer className={`on-cobalt ${styles.footer}`}>
      <div className={styles.inner}>
        <div className={styles.mainGrid}>
          <Reveal className={styles.brandCol}>
            <div>
              <Link href="/" className={`display ${styles.brandName}`}>
                {studio.name}
              </Link>
              <p className={styles.manifesto}>
                An architecture and interior practice crafting quiet spaces
                shaped by natural light, honest materials, and enduring
                proportion.
              </p>
            </div>

            <div className={styles.ctaWrap}>
              <Link href="/kontak" className={styles.ctaLink}>
                <span>Start a project conversation</span>
                <span aria-hidden className={styles.ctaArrow}>
                  →
                </span>
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.08} className={styles.menuGrid}>
            <div>
              <h3 className={styles.colHeading}>Studio</h3>
              <ul className={styles.linkList}>
                {studioLinks.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className={styles.textLink}>
                      <span>{item.label}</span>
                      <span aria-hidden className={styles.textLinkLine} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className={styles.colHeading}>Disciplines</h3>
              <ul className={styles.linkList}>
                {disciplineLinks.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className={styles.textLink}>
                      <span>{item.label}</span>
                      <span aria-hidden className={styles.textLinkLine} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className={styles.colHeading}>Connect</h3>
              <address className={styles.address}>
                <p>
                  <a
                    href={`mailto:${contact.email}`}
                    className={styles.textLink}
                  >
                    <span>{contact.email}</span>
                    <span aria-hidden className={styles.textLinkLine} />
                  </a>
                </p>
                <p className={`tnum ${styles.contactValue}`}>
                  {contact.whatsapp}
                </p>
                <p className={styles.contactValue}>{contact.instagram}</p>
                <p className={styles.contactAddress}>{contact.address}</p>
              </address>
            </div>
          </Reveal>
        </div>

        <div className={styles.colophon}>
          <p className="tnum">
            © {new Date().getFullYear()} {studio.name}. All rights reserved.
          </p>
          <div className={styles.colophonRight}>
            <span>Bandung, Indonesia</span>
            <a href="#isi" className={styles.topLink}>
              Back to top ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
