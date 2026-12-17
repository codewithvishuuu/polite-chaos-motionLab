"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { GalleryFrame, GalleryLayout } from "@/lib/projects";

gsap.registerPlugin(ScrollTrigger);

const layoutStyles: Record<GalleryLayout, { width: string; aspect: string }> = {
  wide: { width: "w-full", aspect: "aspect-[4/3] md:aspect-[16/10]" },
  full: { width: "w-full", aspect: "aspect-[4/3]" },
  feature: { width: "mx-auto w-[88%] md:w-[70%]", aspect: "aspect-[4/3]" },
  portrait: { width: "mx-auto w-[84%] max-w-[540px]", aspect: "aspect-[4/5]" },
  cinema: { width: "w-full", aspect: "aspect-[4/3] md:aspect-[16/9]" },
};

export function ProjectGallery({ frames }: { frames: GalleryFrame[] }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rootRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".gallery-item");
      items.forEach((item) => {
        gsap.fromTo(
          item,
          { y: 70, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: item,
              start: "top 87%",
              once: true,
            },
          },
        );
        const image = item.querySelector<HTMLElement>(".gallery-img");
        if (!image) return;
        gsap.fromTo(
          image,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: "none",
            scrollTrigger: {
              trigger: item,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      });
    }, rootRef);

    return () => ctx.revert();
  }, [frames]);

  return (
    <div ref={rootRef} className="mx-auto max-w-[1520px] space-y-8 px-3 sm:px-5 md:space-y-14 md:px-6">
      {frames.map((frame, index) => {
        const style = layoutStyles[frame.layout];
        return (
          <figure key={frame.src} className={`gallery-item ${style.width}`}>
            <div className={`relative overflow-hidden rounded-2xl bg-mist md:rounded-[28px] ${style.aspect}`}>
              <Image
                src={frame.src}
                alt={frame.alt}
                fill
                sizes="(max-width: 767px) 100vw, 90vw"
                className="gallery-img scale-[1.08] object-cover"
              />
            </div>
            <figcaption className="mt-3 flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted md:mt-4">
              <span>FIG. {String(index + 2).padStart(2, "0")}</span>
              <span>{frame.title}</span>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
