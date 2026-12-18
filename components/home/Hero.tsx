"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { CircleCta } from "@/components/site/CircleCta";
import { useSite } from "@/components/site/site-context";

export function Hero() {
  const { introDone } = useSite();
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!introDone || !rootRef.current) return;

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
          { yPercent: 0, y: 0, duration: 1.05, stagger: 0.11 },
          0,
        )
        .fromTo(
          fades,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.8, stagger: 0.09 },
          "-=0.55",
        );
    }, rootRef);

    return () => ctx.revert();
  }, [introDone]);

  return (
    <section
      ref={rootRef}
      aria-labelledby="hero-title"
      className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-bone px-4 pb-20 pt-28 sm:px-6 md:pb-24 md:pt-32"
    >
      <span
        aria-hidden="true"
        className="micro pointer-events-none absolute left-6 top-1/2 hidden -translate-y-1/2 -rotate-180 text-muted [writing-mode:vertical-rl] lg:block"
      >
        © VISHAL KUMAR (VVISHUUU)
      </span>
      <span
        aria-hidden="true"
        className="micro pointer-events-none absolute right-6 top-1/2 hidden -translate-y-1/2 text-muted [writing-mode:vertical-rl] lg:block"
      >
        ( WORKROOM 101 )
      </span>

      <div className="relative z-10 flex w-full max-w-[1380px] flex-col items-center text-center">
        <h1 id="hero-title" className="display hero-title w-full">
          <span className="line-mask">
            <span className="line-inner">CRAFTING DIGITAL</span>
          </span>
          <span className="line-mask">
            <span className="line-inner">WORLDS WITH A BIT</span>
          </span>
          <span className="line-mask">
            <span className="line-inner">
              OF <span className="text-orange">MISCHIEF</span>
            </span>
          </span>
        </h1>

        <p className="hero-fade mt-7 max-w-[35rem] text-balance text-[15px] leading-[1.6] text-ink/75 sm:text-[17px] md:mt-8 md:text-[18px]">
          We build visuals, stories, and systems for people who like their creativity a little
          unpredictable.
        </p>

        <div className="hero-fade mt-8 md:mt-10">
          <CircleCta href="/studio" label="OPEN CREATIVE STUDIO" size="lg" />
        </div>
      </div>
    </section>
  );
}
