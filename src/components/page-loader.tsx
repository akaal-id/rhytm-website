"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LogoMotion } from "@/components/logo-motion";
import styles from "./page-loader.module.css";

// Unhurried logo pass. The mark is fully traced and filled at ~62% of the pass, so holding to
// ~72% lets it settle on the solid pose before anything changes (no cut mid-animation).
const PASS_S = 3.2;
const PLAY_MS = Math.round(PASS_S * 1000 * 0.72);
const SETTLE_MS = 400; // after the new page mounts, before fading out
const FADE_MS = 700;

/**
 * Black loading screen with the 3D Rhythm mark.
 * Internal link click: loader in → logo plays a full pass → navigate → fade out.
 * First load and back/forward: page is already there, so cover it and play, then fade.
 */
export function PageLoader() {
  const pathname = usePathname();
  const router = useRouter();
  const [phase, setPhase] = useState<"show" | "fade" | "done">("show");
  const [entering, setEntering] = useState(false); // fade in on link clicks (first load starts covered)
  const navigating = useRef(false);
  const reduce = useRef(false);

  // Hold internal navigations until the logo has played
  useEffect(() => {
    reduce.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = 0;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest("a");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      // Other sites, and same-page/hash links, go through untouched
      if (url.origin !== location.origin || url.pathname === location.pathname) return;

      // Capture phase + stopPropagation: Next's <Link> never sees it, we navigate ourselves
      e.preventDefault();
      e.stopPropagation();
      navigating.current = true;
      setEntering(true);
      setPhase("show");
      clearTimeout(timer);
      timer = window.setTimeout(
        () => router.push(url.pathname + url.search + url.hash),
        reduce.current ? 150 : PLAY_MS
      );
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimeout(timer);
    };
  }, [router]);

  // New page mounted (or first load / back-forward): cover before paint, then fade out
  useLayoutEffect(() => {
    setPhase("show");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = reduced ? 120 : navigating.current ? SETTLE_MS : PLAY_MS;
    navigating.current = false;
    setEntering(false);
    const fade = reduced ? 150 : FADE_MS;
    const t1 = setTimeout(() => setPhase("fade"), hold);
    const t2 = setTimeout(() => setPhase("done"), hold + fade);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [pathname]);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden
      className={`${styles.loader} ${
        phase === "fade" ? styles.loaderHidden : styles.loaderVisible
      } ${entering ? styles.loaderEnter : ""}`}
    >
      <div className={styles.illustration}>
        <LogoMotion pass={PASS_S} />
      </div>
    </div>
  );
}
