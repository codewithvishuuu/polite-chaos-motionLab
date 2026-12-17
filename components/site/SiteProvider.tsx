"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Header } from "./Header";
import { MenuOverlay } from "./MenuOverlay";
import { Preloader } from "./Preloader";
import { WAVE_PATH_A, WAVE_PATH_B, WaveTransition } from "./WaveTransition";
import { SiteContext } from "./site-context";

gsap.registerPlugin(ScrollTrigger);

const nextFrame = () =>
  new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => resolve());
  });

const wait = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });

export function SiteProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [showPreloader, setShowPreloader] = useState(true);
  const [introDone, setIntroDone] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const wavePanelRef = useRef<HTMLDivElement>(null);
  const wavePathRef = useRef<SVGPathElement>(null);
  const transitioningRef = useRef(false);
  const pathWaitersRef = useRef<Array<() => void>>([]);
  const showPreloaderRef = useRef(showPreloader);
  const menuOpenRef = useRef(menuOpen);

  useEffect(() => {
    showPreloaderRef.current = showPreloader;
    menuOpenRef.current = menuOpen;
  }, [showPreloader, menuOpen]);

  // Reduced-motion visitors skip the intro overlay entirely.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShowPreloader(false);
      setIntroDone(true);
    }
  }, []);

  // Lenis smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.1,
    });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    if (showPreloaderRef.current || menuOpenRef.current) lenis.stop();

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Lock the page while the preloader or menu is open.
  useEffect(() => {
    const lenis = lenisRef.current;
    const locked = showPreloader || menuOpen;
    document.documentElement.style.overflow = locked ? "hidden" : "";
    if (locked) {
      lenis?.stop();
    } else if (!transitioningRef.current) {
      lenis?.start();
    }
  }, [showPreloader, menuOpen]);

  // A route has changed: release waiting navigations, reset scroll, refresh triggers.
  useEffect(() => {
    const waiters = pathWaitersRef.current.splice(0);
    waiters.forEach((resolve) => resolve());

    const lenis = lenisRef.current;
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);

    const first = window.setTimeout(() => ScrollTrigger.refresh(), 140);
    const second = window.setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(second);
    };
  }, [pathname]);

  // Refresh measurements once fonts and images settle.
  useEffect(() => {
    let alive = true;
    const refresh = () => {
      if (alive) ScrollTrigger.refresh();
    };
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh).catch(() => undefined);
    return () => {
      alive = false;
      window.removeEventListener("load", refresh);
    };
  }, []);

  const handleIntroDone = useCallback(() => {
    setShowPreloader(false);
    setIntroDone(true);
    window.setTimeout(() => ScrollTrigger.refresh(), 90);
    window.setTimeout(() => ScrollTrigger.refresh(), 750);
  }, []);

  const navigate = useCallback(
    async (href: string) => {
      if (transitioningRef.current) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const samePath = href === pathname;

      if (reduce) {
        setMenuOpen(false);
        if (samePath) {
          window.scrollTo(0, 0);
        } else {
          router.push(href);
        }
        return;
      }

      transitioningRef.current = true;
      const lenis = lenisRef.current;
      const panel = wavePanelRef.current;
      const path = wavePathRef.current;
      lenis?.stop();
      let morph: gsap.core.Tween | null = null;

      try {
        // 1. Enter: sweep the single solid wave panel from fully off-screen left
        // (xPercent -100) to flood 100% of the viewport with bleed on every edge.
        if (panel) {
          // Reset the CSS no-flash offset before applying GSAP's percentage offset.
          gsap.set(panel, { x: 0, xPercent: -100 });
          if (path) {
            path.setAttribute("d", WAVE_PATH_A);
            morph = gsap.to(path, {
              attr: { d: WAVE_PATH_B },
              duration: 0.85,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            });
          }
          await gsap.to(panel, { xPercent: 0, duration: 0.64, ease: "power3.inOut" });
          await nextFrame();
        }

        if (samePath) {
          setMenuOpen(false);
          if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
          else window.scrollTo(0, 0);
          await nextFrame();
          ScrollTrigger.refresh();
        } else {
          // 2. Hold completely solid, swap the route, wait for the new pathname
          // to commit and paint, then keep the solid cover for at least 140ms.
          const pathChanged = new Promise<void>((resolve) => {
            // Never uncover the old page if a slow client navigation has not mounted.
            const timeout = window.setTimeout(() => window.location.assign(href), 4000);
            pathWaitersRef.current.push(() => {
              window.clearTimeout(timeout);
              resolve();
            });
          });
          router.push(href);
          await Promise.all([pathChanged, wait(140)]);
          setMenuOpen(false);
          await nextFrame();
          await nextFrame();
          ScrollTrigger.refresh();
        }

        // 3. Exit: sweep the trailing wavy edge out right until xPercent 100,
        // fully revealing the new page with no flat vertical seams.
        if (panel) {
          await gsap.to(panel, { xPercent: 100, duration: 0.64, ease: "power3.inOut" });
        }
      } finally {
        morph?.kill();
        if (path) path.setAttribute("d", WAVE_PATH_A);
        if (panel) gsap.set(panel, { xPercent: -100 });
        transitioningRef.current = false;
        lenisRef.current?.start();
      }
    },
    [pathname, router],
  );

  const scrollToTop = useCallback(() => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.25 });
      return;
    }
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, []);

  const value = useMemo(
    () => ({ introDone, menuOpen, setMenuOpen, navigate, scrollToTop }),
    [introDone, menuOpen, navigate, scrollToTop],
  );

  return (
    <SiteContext.Provider value={value}>
      {showPreloader ? <Preloader onDone={handleIntroDone} /> : null}
      <WaveTransition panelRef={wavePanelRef} pathRef={wavePathRef} />
      <Header />
      <MenuOverlay />
      {children}
    </SiteContext.Provider>
  );
}
