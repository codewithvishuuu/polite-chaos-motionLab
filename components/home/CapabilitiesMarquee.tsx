"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { marqueeRows } from "@/lib/data";

gsap.registerPlugin(ScrollTrigger);

function Thumb({ number }: { number: number }) {
  return (
    <div className="relative aspect-[16/10] w-[clamp(118px,17vw,250px)] flex-none overflow-hidden rounded-xl bg-mist md:rounded-2xl">
      <Image
        src={`/spotlight/spotlight-${number}.jpg`}
        alt=""
        fill
        sizes="(max-width: 767px) 130px, 250px"
        className="object-cover"
      />
    </div>
  );
}

export function CapabilitiesMarquee() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rootRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const rows = gsap.utils.toArray<HTMLElement>(".cap-row");
      rows.forEach((row, index) => {
        const track = row.querySelector<HTMLElement>(".cap-track");
        if (!track) return;
        const from = index % 2 === 0 ? -12 : -96;
        const to = index % 2 === 0 ? -96 : -12;
        gsap.fromTo(
          track,
          { x: from },
          {
            x: to,
            ease: "none",
            scrollTrigger: {
              trigger: rootRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      // Word reveal: characters illuminate and expand from light to ultra-bold
      // as each row passes the viewport focus line.
      gsap.utils.toArray<HTMLElement>(".cap-word").forEach((word) => {
        const chars = gsap.utils.toArray<HTMLElement>(".cap-char", word);
        if (!chars.length) return;
        const step = (2.6 - 0.8) / (chars.length - 1);
        gsap.set(chars, { opacity: 0.2, fontWeight: 250 });
        gsap.set(word, { transformOrigin: "50% 55%", scale: 0.94 });

        gsap
          .timeline({
            scrollTrigger: {
              trigger: word,
              start: "top 88%",
              end: "center 45%",
              scrub: 1,
              invalidateOnRefresh: true,
            },
          })
          .to(
            chars,
            {
              opacity: 1,
              fontWeight: 900,
              color: "#141211",
              ease: "none",
              duration: 0.8,
              stagger: step,
            },
            0,
          )
          .to(word, { scale: 1.02, ease: "power1.out", duration: 2.6 }, 0);
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      aria-label="Capabilities: hyperreal, fragmented, softcore, motion"
      className="relative overflow-hidden bg-bone py-14 md:py-24"
    >
      <div className="space-y-1.5 md:space-y-2.5">
        {marqueeRows.map((row) => (
          <div key={row.word} className="cap-row overflow-hidden">
            <div className="cap-track flex w-max min-w-[114vw] items-center justify-between gap-3 pr-[2vw] will-change-transform md:gap-5 md:pr-[3vw]">
              {row.before.map((number) => (
                <Thumb key={`before-${number}`} number={number} />
              ))}
              <span className="cap-word display flex-none whitespace-nowrap px-1 text-[clamp(3.5rem,10.2vw,9.5rem)] leading-[0.82] tracking-[-0.02em] md:px-2">
                {Array.from(row.word).map((char, charIndex) => (
                  <span key={`${row.word}-${charIndex}`} className="cap-char inline-block">
                    {char}
                  </span>
                ))}
              </span>
              {row.after.map((number) => (
                <Thumb key={`after-${number}`} number={number} />
              ))}
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 flex-none rounded-full bg-orange md:h-4 md:w-4"
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
