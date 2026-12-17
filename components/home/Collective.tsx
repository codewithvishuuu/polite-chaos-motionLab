"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CircleCta } from "@/components/site/CircleCta";

gsap.registerPlugin(ScrollTrigger);

const statement =
  "Polite Chaos is connected to The Noise Network, a collective of studios exploring digital art as emotion, motion, and code.";

export function Collective() {
  const sectionRef = useRef<HTMLElement>(null);
  const paragraphRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!paragraphRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const chars = gsap.utils.toArray<HTMLElement>(".collective-char");
      gsap.set(chars, { opacity: 0.2 });
      gsap.to(chars, {
        opacity: 1,
        ease: "none",
        duration: 0.25,
        stagger: 0.02,
        scrollTrigger: {
          trigger: paragraphRef.current,
          start: "top 78%",
          end: "bottom 45%",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const words = statement.split(" ");

  return (
    <section
      ref={sectionRef}
      aria-label="Part of the collective"
      className="relative overflow-hidden bg-bone px-4 py-24 sm:px-6 md:px-8 md:py-36"
    >
      <div className="mx-auto grid max-w-[1440px] gap-8 lg:grid-cols-[minmax(180px,240px)_minmax(0,1fr)] lg:gap-16">
        <div className="flex items-start gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/70 lg:sticky lg:top-28 lg:h-fit">
          <span aria-hidden="true" className="mt-[3px] h-1.5 w-1.5 flex-none rounded-full bg-orange" />
          PART OF THE COLLECTIVE
        </div>

        <div>
          <p
            ref={paragraphRef}
            className="max-w-[1120px] font-sans text-[clamp(1.55rem,3.15vw,3.15rem)] font-medium leading-[1.16] tracking-[-0.03em] text-ink"
          >
            {words.map((word, wordIndex) => (
              <span key={`${word}-${wordIndex}`}>
                <span className="inline-block whitespace-nowrap">
                  {Array.from(word).map((char, charIndex) => (
                    <span key={`${char}-${charIndex}`} className="collective-char inline-block">
                      {char}
                    </span>
                  ))}
                </span>
                {wordIndex < words.length - 1 ? " " : null}
              </span>
            ))}
          </p>

          <div className="mt-10 md:mt-14">
            <CircleCta href="/contact" label="DROP YOUR PORTFOLIO" size="lg" />
          </div>
        </div>
      </div>
    </section>
  );
}
