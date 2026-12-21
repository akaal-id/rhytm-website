"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { contact, studio } from "@/lib/mock-data";
import styles from "./site-header.module.css";
import { Chevron } from "@/components/chevron";

const links = [
  { href: "/karya", label: "Work" },
  { href: "/pricing", label: "Pricing" },
  { href: "/kontak", label: "Contact" },
];

const whatsappHref = `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`;

export function SiteHeader() {
  const pathname = usePathname();
  const home = pathname === "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    setOpen(false);
    setHidden(false);
  }, [pathname]);

  useEffect(() => {
    // Homepage intro sets data-hero-top: treat the hero's pinned end as "top of page".
    const rel = (y: number) =>
      y - Number(document.documentElement.dataset.heroTop || 0);

    lastY.current = window.scrollY;
    setScrolled(rel(window.scrollY) > 40);

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = Math.max(0, window.scrollY);
        const delta = y - lastY.current;

        setScrolled(rel(y) > 40);

        if (rel(y) <= 40) {
          setHidden(false);
        } else if (delta > 6 && rel(y) > 80) {
          setHidden(true);
        } else if (delta < -6) {
          setHidden(false);
        }

        lastY.current = y;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isTransparent = home && !scrolled && !open;
  const isHidden = hidden && !open;
  const current = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <header
        data-site-header
        onFocusCapture={() => setHidden(false)}
        className={`${styles.header} ${
          isHidden ? styles.hidden : styles.visible
        } ${
          open
            ? `on-photo ${styles.menuOpenHeader}`
            : isTransparent
              ? `on-photo ${styles.transparent}`
              : styles.solid
        }`}
      >
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.95, ease: [0.16, 1, 0.3, 1] }}
          className={`${styles.inner} ${
            open || isTransparent
              ? styles.innerLightBorder
              : styles.innerDarkBorder
          }`}
        >
          <div className={styles.brandCol}>
            <Link
              href="/"
              className={`display ${styles.brandLink}`}
              aria-label={`${studio.name}, home`}
            >
              <Image
                src="/logo.png"
                alt=""
                width={28}
                height={28}
                priority
                className={styles.brandLogo}
              />
              <span>{studio.name}</span>
            </Link>
          </div>

          <nav aria-label="Primary" className={styles.nav}>
            <ul className={styles.navList}>
              {links.map((l) => {
                const active = current(l.href);
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={active ? "page" : undefined}
                      className={`${styles.navLink} ${
                        active ? styles.navLinkActive : ""
                      }`}
                    >
                      <span>{l.label}</span>
                      <span
                        aria-hidden
                        className={`${styles.navUnderline} ${
                          open || isTransparent
                            ? styles.underlineLight
                            : styles.underlineDark
                        }`}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className={styles.rightCol}>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.ctaBtn} ${
                isTransparent ? styles.ctaBtnTransparent : styles.ctaBtnSolid
              }`}
            >
              <span>Get in Touch</span>
              <Chevron />
            </a>

            <button
              type="button"
              className={styles.mobileToggle}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </motion.div>

        <AnimatePresence>
          {open && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className={styles.mobileDrawer}
            >
              <nav aria-label="Mobile navigation">
                <ul className={styles.mobileList}>
                  {links.map((l, idx) => (
                    <li key={l.href} className={styles.mobileItem}>
                      <Link
                        href={l.href}
                        className={`display ${styles.mobileLink}`}
                      >
                        {l.label}
                        <span className={`tnum ${styles.mobileIndex}`}>
                          0{idx + 1}
                        </span>
                      </Link>
                    </li>
                  ))}
                  <li className={styles.mobileCtaItem}>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.mobileCtaBtn}
                    >
                      Get in Touch <Chevron />
                    </a>
                  </li>
                </ul>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {!home && <div aria-hidden className={styles.spacer} />}
    </>
  );
}
