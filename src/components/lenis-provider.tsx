"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import Lenis from "lenis";
import Snap from "lenis/snap";

const LenisContext = createContext<Lenis | null>(null);

export function useLenis() {
  return useContext(LenisContext);
}

/**
 * Shared snap feel for full-screen stops: settles only when scrolling halts
 * within 35% of a screen from a stop. Desktop only (null on touch-sized
 * screens, where it would fight native momentum).
 */
export function createSnap(lenis: Lenis) {
  if (!matchMedia("(min-width: 768px)").matches) return null;
  return new Snap(lenis, {
    type: "proximity",
    distanceThreshold: "35%",
    duration: 0.9,
    easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
    debounce: 180,
  });
}

export function LenisProvider({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const instance = new Lenis({
      autoRaf: true,
      anchors: true,
      lerp: 0.085,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
    });

    setLenis(instance);

    return () => {
      instance.destroy();
      setLenis(null);
    };
  }, []);

  useEffect(() => {
    if (!lenis) return;
    lenis.scrollTo(0, { immediate: true });
  }, [pathname, lenis]);

  return (
    <MotionConfig reducedMotion="user">
      <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
    </MotionConfig>
  );
}
