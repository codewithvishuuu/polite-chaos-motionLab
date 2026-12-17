"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUp } from "lucide-react";
import { footerObjects } from "@/lib/data";
import { TransitionLink } from "./TransitionLink";
import { useSite } from "./site-context";

gsap.registerPlugin(ScrollTrigger);

// Desktop anchors are percentages of the footer; on mobile the objects tuck into
// bands above and below the headline. Collisions are resolved from measured text.
const MOBILE_X = [0.11, 0.29, 0.5, 0.71, 0.89];
const MOBILE_Y_TOP = [0.34, 0.66, 0.42, 0.64, 0.36];
const MOBILE_Y_BOTTOM = [0.64, 0.36, 0.64, 0.36, 0.64];
const PARALLAX = [10, 6, 8, 7, 9, 8, 7, 10, 6, 9];
const SEARCH_SCALES = [1, 0.92, 0.86, 0.8, 0.74, 0.68];

type ScatterTarget = { x: number; y: number; rotation: number; scale: number };
type Bounds = { left: number; top: number; right: number; bottom: number };
type Placement = { cx: number; cy: number; scale: number; rect: Bounds };

const overlaps = (a: Bounds, b: Bounds) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

const expand = (b: Bounds, by: number): Bounds => ({
  left: b.left - by,
  top: b.top - by,
  right: b.right + by,
  bottom: b.bottom + by,
});

// Glyph-accurate bounds: block children would report the full column width.
function textBounds(element: HTMLElement): Bounds {
  const range = document.createRange();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const bounds: Bounds = { top: Infinity, right: -Infinity, bottom: -Infinity, left: Infinity };
  let node = walker.nextNode();
  while (node) {
    range.selectNodeContents(node);
    for (const rect of Array.from(range.getClientRects())) {
      if (rect.width === 0 || rect.height === 0) continue;
      bounds.top = Math.min(bounds.top, rect.top);
      bounds.right = Math.max(bounds.right, rect.right);
      bounds.bottom = Math.max(bounds.bottom, rect.bottom);
      bounds.left = Math.min(bounds.left, rect.left);
    }
    node = walker.nextNode();
  }
  return bounds;
}

function torontoTime() {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Toronto",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const parts = formatter.formatToParts(new Date());
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return `${pick("hour")}:${pick("minute")}:${pick("second")}`;
}

export function Footer() {
  const { scrollToTop } = useSite();
  const footerRef = useRef<HTMLElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const arrowRef = useRef<HTMLSpanElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const scatterTlRef = useRef<gsap.core.Timeline | null>(null);
  const [time, setTime] = useState("--:--:--");

  useEffect(() => {
    setTime(torontoTime());
    const id = window.setInterval(() => setTime(torontoTime()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Objects start at their anchors and step out to the nearest spot that clears the
  // measured headline, arrow, bars and already-placed stickers.
  const measureTargets = useCallback((): ScatterTarget[] => {
    const footer = footerRef.current;
    const headline = headlineRef.current;
    const arrow = arrowRef.current;
    const topBar = topBarRef.current;
    const bottomBar = bottomBarRef.current;
    const items = itemRefs.current;
    if (!footer || !headline || !arrow || !topBar || !bottomBar) return [];
    if (items.length !== footerObjects.length || items.some((item) => !item)) return [];

    const box = footer.getBoundingClientRect();
    const width = footer.clientWidth;
    const height = footer.clientHeight;
    const compact = width < 768;
    const rel = (b: Bounds): Bounds => ({
      left: b.left - box.left,
      top: b.top - box.top,
      right: b.right - box.left,
      bottom: b.bottom - box.top,
    });
    const text = rel(textBounds(headline));
    const arrowBox = rel(arrow.getBoundingClientRect());
    const contentTop = topBar.getBoundingClientRect().bottom - box.top;
    const contentBottom = bottomBar.getBoundingClientRect().top - box.top;
    const edge = compact ? 8 : 10;
    const gap = compact ? 16 : 22;
    const barGap = 12;
    const pairGap = 10;
    const obstacles = [
      ...Array.from(headline.querySelectorAll<HTMLElement>(":scope > span")).map((span) =>
        expand(rel(textBounds(span)), gap),
      ),
      expand(arrowBox, gap),
    ];
    const placed: Bounds[] = [];

    return footerObjects.map((object, index) => {
      const item = items[index] as HTMLDivElement;
      const radians = (Math.abs(object.rotation) * Math.PI) / 180;
      const extent = item.offsetWidth * (Math.cos(radians) + Math.sin(radians));
      const slot = index % 5;
      let anchorX: number;
      let anchorY: number;
      let baseScale: number;

      if (compact) {
        const topBand = index < 5;
        const bandTop = topBand ? contentTop : arrowBox.bottom;
        const bandBottom = topBand ? text.top : contentBottom;
        const bandFraction = topBand ? MOBILE_Y_TOP[slot] : MOBILE_Y_BOTTOM[slot];
        anchorX = MOBILE_X[slot] * width;
        anchorY = bandTop + Math.max(0, bandBottom - bandTop) * bandFraction;
        baseScale = 0.66;
      } else {
        anchorX = (object.x / 100) * width;
        anchorY = (object.y / 100) * height;
        baseScale = 1;
      }

      const searchRadius = compact ? 90 : 260;
      const find = (scale: number): Placement | null => {
        const half = (extent * scale) / 2;
        const minCenterX = edge + half;
        const maxCenterX = width - edge - half;
        const minCenterY = contentTop + barGap + half;
        const maxCenterY = contentBottom - barGap - half;
        if (minCenterX > maxCenterX || minCenterY > maxCenterY) return null;
        for (let radius = 0; radius <= searchRadius; radius += compact ? 5 : 8) {
          const steps = radius === 0 ? 1 : 24;
          for (let step = 0; step < steps; step++) {
            const angle = (step / steps) * Math.PI * 2;
            const cx = Math.min(Math.max(anchorX + Math.cos(angle) * radius, minCenterX), maxCenterX);
            const cy = Math.min(Math.max(anchorY + Math.sin(angle) * radius, minCenterY), maxCenterY);
            const rect: Bounds = { left: cx - half, top: cy - half, right: cx + half, bottom: cy + half };
            if (obstacles.some((obstacle) => overlaps(rect, obstacle))) continue;
            if (placed.some((other) => overlaps(rect, expand(other, pairGap)))) continue;
            return { cx, cy, scale, rect };
          }
        }
        return null;
      };

      let chosen: Placement | null = null;
      for (const relativeScale of SEARCH_SCALES) {
        chosen = find(baseScale * relativeScale);
        if (chosen) break;
      }
      if (!chosen) {
        // Fallback for extreme viewports where no full gap exists.
        const scale = baseScale * 0.5;
        const half = (extent * scale) / 2;
        const cx = Math.min(Math.max(anchorX, edge + half), width - edge - half);
        const cy = Math.min(Math.max(anchorY, contentTop + barGap + half), contentBottom - barGap - half);
        chosen = { cx, cy, scale, rect: { left: cx - half, top: cy - half, right: cx + half, bottom: cy + half } };
      }
      placed.push(chosen.rect);

      return {
        x: chosen.cx - width / 2,
        y: chosen.cy - height / 2,
        rotation: object.rotation,
        scale: chosen.scale,
      };
    });
  }, []);

  const scatter = useCallback(() => {
    const items = itemRefs.current.filter(Boolean) as HTMLDivElement[];
    const targets = measureTargets();
    if (!items.length || targets.length !== items.length) return;

    scatterTlRef.current?.kill();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((item, index) => {
        gsap.set(item, {
          ...targets[index],
          xPercent: -50,
          yPercent: -50,
          opacity: 1,
          visibility: "visible",
        });
      });
      return;
    }

    scatterTlRef.current = gsap.timeline();
    scatterTlRef.current
      .set(items, {
        xPercent: -50,
        yPercent: -50,
        x: 0,
        y: 0,
        rotation: 0,
        scale: 0.2,
        opacity: 0,
        visibility: "visible",
      })
      .to(
        items,
        {
          x: (index: number) => targets[index].x,
          y: (index: number) => targets[index].y,
          rotation: (index: number) => targets[index].rotation,
          scale: (index: number) => targets[index].scale,
          opacity: 1,
          duration: 1.05,
          ease: "back.out(1.5)",
          stagger: 0.055,
        },
        0,
      );
  }, [measureTargets]);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      scatter();
      return () => scatterTlRef.current?.kill();
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: footer,
        start: "top 70%",
        once: true,
        onEnter: () => scatter(),
      });
      footer.querySelectorAll<HTMLElement>(".scatter-parallax").forEach((layer, index) => {
        const depth = PARALLAX[index % PARALLAX.length];
        gsap.fromTo(
          layer,
          { y: depth },
          {
            y: -depth,
            ease: "none",
            scrollTrigger: { trigger: footer, start: "top bottom", end: "top top", scrub: 0.6 },
          },
        );
      });
    }, footer);

    return () => {
      ctx.revert();
      scatterTlRef.current?.kill();
    };
  }, [scatter]);

  return (
    <footer ref={footerRef} className="relative overflow-hidden bg-ink text-bone">
      <div className="relative flex min-h-[88dvh] flex-col px-5 sm:px-8">
        <div
          ref={topBarRef}
          className="relative z-20 flex items-center justify-between py-6 font-mono text-[10px] uppercase tracking-[0.16em] text-bone/45"
        >
          <span>(READY WHEN YOU ARE)</span>
          <span className="hidden sm:inline">(EST. 2025 — OSLO)</span>
          <span className="sm:hidden">OSLO / 2025</span>
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {footerObjects.map((object, index) => (
            <div
              key={object.src}
              ref={(element) => {
                itemRefs.current[index] = element;
              }}
              className="scatter-item aspect-square"
              style={{ width: object.size }}
            >
              <div className="scatter-parallax h-full w-full">
                <div
                  className="scatter-float relative h-full w-full"
                  style={{
                    animationDelay: `${object.delay}s`,
                    animationDuration: `${3.5 + (index % 4) * 0.5}s`,
                  }}
                >
                  <Image
                    src={object.src}
                    alt=""
                    fill
                    sizes="140px"
                    className="object-contain drop-shadow-[0_18px_26px_rgba(0,0,0,0.35)]"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="relative z-20 flex flex-1 flex-col items-center justify-center py-14 text-center md:py-16">
          <TransitionLink
            href="/contact"
            onMouseEnter={scatter}
            aria-label="Let’s build something that feels alive. Start a project."
            className="group relative block w-full max-w-[1380px]"
          >
            <h2
              ref={headlineRef}
              className="display mx-auto text-[clamp(2.55rem,12.4vw,12.4rem)] leading-[0.88] tracking-[-0.02em]"
            >
              <span className="block">LET’S BUILD</span>
              <span className="block">SOMETHING THAT</span>
              <span className="block">
                FEELS{" "}
                <span className="text-orange transition-colors duration-500 group-hover:text-bone">
                  ALIVE
                </span>
              </span>
            </h2>
            <span
              ref={arrowRef}
              className="mx-auto mt-8 flex h-12 w-12 items-center justify-center rounded-full border border-bone/25 text-bone transition-colors duration-500 group-hover:border-orange group-hover:bg-orange group-hover:text-ink md:mt-10"
            >
              <ArrowDown aria-hidden="true" size={18} strokeWidth={1.8} className="arrow-bounce" />
            </span>
          </TransitionLink>
        </div>

        <div
          ref={bottomBarRef}
          className="relative z-20 grid grid-cols-1 items-center gap-3 border-t border-bone/15 py-5 font-mono text-[10px] uppercase tracking-[0.14em] text-bone/65 md:grid-cols-3"
        >
          <div className="flex items-center justify-center gap-2 md:justify-start">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-orange" />
            <span suppressHydrationWarning>Toronto, ON {time}</span>
          </div>
          <div className="text-center">Developed by Vishal Kumar (vvishuuu)</div>
          <div className="flex justify-center md:justify-end">
            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-2 text-bone/65 transition-colors hover:text-orange"
            >
              <span>Back to top</span>
              <ArrowUp
                aria-hidden="true"
                size={13}
                strokeWidth={1.8}
                className="transition-transform duration-300 group-hover:-translate-y-0.5"
              />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
