"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSite } from "@/components/site/site-context";

gsap.registerPlugin(ScrollTrigger);

export function StudioHero() {
  const { introDone } = useSite();
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!introDone || !root) return;

    const ctx = gsap.context(() => {
      const lines = gsap.utils.toArray<HTMLElement>(".line-inner");
      const fades = gsap.utils.toArray<HTMLElement>(".hero-fade");

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(lines, { yPercent: 0, y: 0 });
        gsap.set(fades, { opacity: 1, y: 0 });
        return;
      }

      gsap
        .timeline({ defaults: { ease: "power4.out" } })
        // y:0 clears the pixel offset GSAP reads from the CSS translateY(115%).
        .fromTo(
          lines,
          { yPercent: 115, y: 0 },
          { yPercent: 0, y: 0, duration: 1.05, stagger: 0.12 },
          0,
        )
        .fromTo(
          fades,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.85, stagger: 0.1 },
          "-=0.55",
        );

      // Stickers drift against each other as the hero scrolls away for a little depth.
      const leftSticker = root.querySelector<HTMLElement>(".studio-sticker-left");
      const rightSticker = root.querySelector<HTMLElement>(".studio-sticker-right");
      const scrollTrigger = {
        trigger: root,
        start: "top top",
        end: "bottom top",
        scrub: 0.6,
      };
      if (leftSticker) {
        gsap.fromTo(leftSticker, { y: 22 }, { y: -22, ease: "none", scrollTrigger });
      }
      if (rightSticker) {
        gsap.fromTo(rightSticker, { y: -16 }, { y: 16, ease: "none", scrollTrigger });
      }
    }, rootRef);

    return () => ctx.revert();
  }, [introDone]);

  return (
    <section
      ref={rootRef}
      aria-labelledby="studio-title"
      className="relative overflow-hidden bg-bone px-4 pb-20 pt-28 text-center sm:px-6 md:pb-28 md:pt-36"
    >
      <div className="mx-auto max-w-[1400px]">
        <h1
          id="studio-title"
          className="display text-[clamp(2.7rem,13.4vw,12.5rem)] leading-[0.86] tracking-[-0.02em]"
        >
          <span className="line-mask">
            <span className="line-inner">
              WE ARE POLITE
            </span>
          </span>
          <span className="line-mask">
            <span className="line-inner">
              WE ARE <span className="text-orange">CHAOS</span>
            </span>
          </span>
        </h1>

        <div className="hero-fade relative mx-auto mt-10 w-[220px] sm:w-[270px] md:mt-14 md:w-[320px]">
          <div
            aria-hidden="true"
            className="studio-sticker studio-sticker-left pointer-events-none absolute -left-[46px] top-[15%] z-10 w-20 -rotate-[12deg] sm:-left-[62px] sm:w-24 md:-left-[96px] md:w-28"
          >
            <div className="animate-float-soft drop-shadow-[0_14px_18px_rgba(20,18,17,0.22)]">
              <Image src="/objects/obj-1.png" alt="" width={1026} height={951} className="h-auto w-full" />
            </div>
          </div>
          <div
            aria-hidden="true"
            className="studio-sticker studio-sticker-right pointer-events-none absolute -right-[40px] bottom-[16%] z-10 w-12 rotate-[14deg] sm:-right-[54px] sm:w-16 md:-right-[82px] md:w-[76px]"
          >
            <div
              className="animate-float-soft drop-shadow-[0_12px_16px_rgba(20,18,17,0.22)]"
              style={{ animationDelay: "1.1s" }}
            >
              <Image src="/objects/obj-2.png" alt="" width={1026} height={1026} className="h-auto w-full" />
            </div>
          </div>

          <div className="relative aspect-[3/4] overflow-hidden rounded-[24px] bg-sun shadow-[0_28px_70px_rgba(20,18,17,0.2)] md:rounded-[28px]">
            <Image
              src="/studio/studio-header.jpg"
              alt="The three Polite Chaos studio founders standing together"
              fill
              priority
              sizes="(max-width: 767px) 270px, 320px"
              className="object-cover"
            />
            <span className="absolute bottom-3 left-3 rounded-full bg-ink/80 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-bone backdrop-blur-sm">
              THE STUDIO / OSLO
            </span>
          </div>
        </div>

        <div className="hero-fade mx-auto mt-10 grid max-w-[790px] gap-5 text-[16px] leading-[1.65] text-ink/80 md:mt-14 md:gap-6 md:text-[19px]">
          <p>
            Polite Chaos is a creative studio shaping digital worlds through motion, color, and
            story. We believe the best work lives somewhere between precision and mischief, where
            considered craft meets the unexpected.
          </p>
          <p>
            We partner with ambitious people who care about how things feel, not just how they look.
            From first sketch to final frame, we chase work that is clear, alive, and a little
            impossible to ignore.
          </p>
        </div>
      </div>
    </section>
  );
}
