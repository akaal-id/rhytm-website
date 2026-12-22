"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLenis } from "@/components/lenis-provider";
import { contact, studio } from "@/lib/mock-data";
import { goToSection, SECTIONS } from "@/lib/section-nav";
import styles from "./site-header.module.css";
import { Chevron } from "@/components/chevron";

const pages = [
  { href: "/karya", label: "Portfolio" },
  { href: "/pricing", label: "Pricing" },
  { href: "/kontak", label: "Contact" },
];

const EXPO = [0.16, 1, 0.3, 1] as const;

const whatsappHref = `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`;

export function SiteHeader() {
  const pathname = usePathname();
  const home = pathname === "/";
  const isDarkPage = pathname === "/pricing" || pathname.startsWith("/pricing/");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const lenis = useLenis();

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
    lenis?.stop();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [open, lenis]);

  // On the homepage, glide to the section in place; elsewhere the /#id link
  // navigates and the homepage picks the hash up on load.
  const onSection = (e: React.MouseEvent, id: string) => {
    if (!home) return;
    e.preventDefault();
    setOpen(false);
    // Wait for the sidebar to close (and scrolling to unlock) first
    setTimeout(() => goToSection(id), 350);
  };

  const isTransparent = home && !scrolled && !open;
  const isHidden = hidden && !open;
  const current = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");
  const light = open || isTransparent || isDarkPage;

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
              : isDarkPage
                ? `on-photo ${styles.darkSolid}`
                : styles.solid
        }`}
      >
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.95, ease: [0.16, 1, 0.3, 1] }}
          className={`${styles.inner} ${
            open || isTransparent || isDarkPage
              ? styles.innerLightBorder
              : styles.innerDarkBorder
          }`}
        >
          <div className={styles.leftCol}>
            <button
              type="button"
              className={`${styles.toggle} ${open ? styles.toggleOpen : ""}`}
              aria-expanded={open}
              aria-controls="site-sidebar"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
            >
              <span />
              <span />
            </button>
          </div>

          <Link
            href="/"
            className={`display ${styles.brandLink}`}
            aria-label={`${studio.name}, home`}
          >
            <Image
              src={light ? "/logo-white.png" : "/logo.png"}
              alt=""
              width={28}
              height={28}
              priority
              className={styles.brandLogo}
            />
            <span>{studio.name}</span>
          </Link>

          <div className={styles.rightCol}>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.ctaBtn} ${
                light ? styles.ctaBtnTransparent : styles.ctaBtnSolid
              }`}
            >
              <span>Get in Touch</span>
              <Chevron />
            </a>
          </div>
        </motion.div>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              aria-hidden
              className={styles.backdrop}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              id="site-sidebar"
              className={`on-photo ${styles.sidebar}`}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.6, ease: EXPO }}
            >
              <nav aria-label="Sections" className={styles.group}>
                <p className={`label ${styles.groupLabel}`}>Sections</p>
                <ul className={styles.list}>
                  {SECTIONS.map((s, i) => (
                    <motion.li
                      key={s.id}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: 0.15 + i * 0.05, ease: EXPO }}
                    >
                      <a
                        href={`/#${s.id}`}
                        onClick={(e) => onSection(e, s.id)}
                        className={`display ${styles.item}`}
                      >
                        <span className={`label tnum ${styles.itemNum}`}>
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {s.label}
                      </a>
                    </motion.li>
                  ))}
                </ul>
              </nav>

              <nav aria-label="Pages" className={styles.group}>
                <p className={`label ${styles.groupLabel}`}>Pages</p>
                <ul className={styles.list}>
                  {pages.map((l, i) => (
                    <motion.li
                      key={l.href}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: 0.35 + i * 0.05, ease: EXPO }}
                    >
                      <Link
                        href={l.href}
                        aria-current={current(l.href) ? "page" : undefined}
                        className={`display ${styles.item}`}
                      >
                        <span className={`label tnum ${styles.itemNum}`}>
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {l.label}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {!home && (
        <div
          aria-hidden
          className={`${styles.spacer} ${isDarkPage ? styles.spacerDark : ""}`}
        />
      )}
    </>
  );
}
