"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, Quote } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { testimonials } from "@/lib/data";

gsap.registerPlugin(ScrollTrigger);

export function Testimonials() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rootRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const slides = gsap.utils.toArray<HTMLElement>(".testimonial-slide");
      const cards = gsap.utils.toArray<HTMLElement>(".testimonial-card");
      const lastSlide = slides[slides.length - 1];
      if (!lastSlide || cards.length !== slides.length) return;

      cards.forEach((card, index) => {
        gsap.set(card, {
          rotation: index % 2 === 0 ? -2.2 : 2.2,
          transformOrigin: "50% 18%",
        });
        if (index === slides.length - 1) return;

        ScrollTrigger.create({
          trigger: slides[index],
          start: "top top",
          endTrigger: lastSlide,
          end: "top top",
          pin: true,
          pinSpacing: false,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        });

        gsap.to(card, {
          scale: 0.92,
          y: -26,
          opacity: 0.32,
          rotation: 0,
          ease: "none",
          scrollTrigger: {
            trigger: slides[index + 1],
            start: "top bottom",
            end: "top top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      aria-labelledby="testimonials-title"
      className="relative overflow-x-clip bg-bone"
    >
      <Reveal className="flex flex-col items-center px-4 pb-10 pt-8 text-center md:pb-4">
        <h2
          id="testimonials-title"
          className="display text-[clamp(3rem,8.6vw,8.6rem)] leading-[0.85]"
        >
          PEOPLE APPROVED
        </h2>
        <span aria-hidden="true" className="mt-4 text-orange">
          <ArrowDown size={30} strokeWidth={1.4} />
        </span>
        <p className="mt-5 max-w-[38rem] text-balance text-[15px] leading-[1.6] text-ink/75 md:text-[17px]">
          Unfiltered thoughts from the people who survived our creative process. Or at least that’s
          what they told us.
        </p>
      </Reveal>

      <div className="relative">
        {testimonials.map((testimonial, index) => {
          const dark = testimonial.foreground === "#EAEAE2";
          return (
            <div
              key={testimonial.name}
              className="testimonial-slide relative flex min-h-[100dvh] items-center justify-center px-3 py-20 sm:px-6 md:px-8"
            >
              <article
                className="testimonial-card flex min-h-[clamp(370px,60vh,580px)] w-full max-w-[1180px] flex-col justify-between rounded-[24px] p-6 shadow-[0_30px_70px_rgba(20,18,17,0.16)] sm:p-10 md:rounded-[32px] md:p-14"
                style={{ background: testimonial.background, color: testimonial.foreground }}
              >
                <div className="flex items-start justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.16em] opacity-70">
                  <span>PEOPLE APPROVED / 0{index + 1}</span>
                  <span className="hidden sm:inline">POLITE CHAOS — TESTIMONIALS</span>
                  <Quote aria-hidden="true" size={28} strokeWidth={1.4} className="shrink-0" />
                </div>

                <blockquote className="display my-8 max-w-[1050px] text-[clamp(1.45rem,2.9vw,2.85rem)] leading-[1.02] tracking-[-0.01em] md:my-10">
                  {testimonial.quote}
                </blockquote>

                <footer
                  className={`flex items-center justify-between gap-4 border-t pt-5 font-mono text-[10px] uppercase tracking-[0.15em] md:text-[11px] ${
                    dark ? "border-bone/20" : "border-ink/20"
                  }`}
                >
                  <p className="font-bold">
                    {testimonial.name}
                    {testimonial.company ? ` / ${testimonial.company}` : ""}
                  </p>
                  <span
                    aria-hidden="true"
                    className="hidden h-2.5 w-2.5 flex-none rounded-full sm:block"
                    style={{
                      background:
                        testimonial.background === "#FF5A00" ? "#141211" : "#FF5A00",
                    }}
                  />
                </footer>
              </article>
            </div>
          );
        })}
      </div>
    </section>
  );
}
