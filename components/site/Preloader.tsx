"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";

const cardImages = [
  "/featured-work/work-1.jpg",
  "/featured-work/work-2.jpg",
  "/featured-work/work-3.jpg",
  "/featured-work/work-4.jpg",
  "/featured-work/work-5.jpg",
  "/featured-work/work-6.jpg",
];

export function Preloader({ onDone }: { onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onDoneRef.current();
      return;
    }
    if (!rootRef.current) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".pre-card");
      const duration = 2.15;
      const step = duration / cards.length;
      const counter = { value: 0 };

      gsap.set(cards, { yPercent: (index) => (index === 0 ? 0 : 100) });
      gsap.set(barRef.current, { scaleX: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "power3.inOut" },
        onComplete: () => onDoneRef.current(),
      });

      tl.to(barRef.current, { scaleX: 1, duration, ease: "power1.inOut" }, 0);
      tl.to(
        counter,
        {
          value: 100,
          duration,
          ease: "power1.inOut",
          onUpdate: () => {
            if (countRef.current) {
              countRef.current.textContent = String(Math.round(counter.value)).padStart(3, "0");
            }
          },
        },
        0,
      );

      cards.forEach((card, index) => {
        if (index === 0) return;
        const start = step * index - 0.07;
        tl.to(cards[index - 1], { yPercent: -100, duration: 0.34 }, start);
        tl.fromTo(card, { yPercent: 100 }, { yPercent: 0, duration: 0.38 }, start);
      });

      tl.to(innerRef.current, { y: -36, opacity: 0, duration: 0.35, ease: "power2.in" }, duration + 0.02);
      tl.to(rootRef.current, { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, duration + 0.12);
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label="Loading Polite Chaos"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-ink text-bone"
    >
      <div className="absolute inset-x-0 top-0 h-[3px] bg-bone/10">
        <div ref={barRef} className="h-full w-full origin-left scale-x-0 bg-orange" />
      </div>

      <div ref={innerRef} className="flex flex-col items-center">
        <div className="relative aspect-square w-[min(280px,68vw)] overflow-hidden rounded-2xl bg-ink shadow-[0_30px_80px_rgba(0,0,0,0.5)]">
          {cardImages.map((src, index) => (
            <div key={src} className="pre-card absolute inset-0 overflow-hidden rounded-2xl">
              <Image
                src={src}
                alt=""
                fill
                sizes="280px"
                priority={index === 0}
                className="object-cover"
              />
            </div>
          ))}
        </div>
        <div className="mt-6 flex w-[min(280px,68vw)] items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-bone/55">
          <span>POLITE CHAOS / WORKROOM 101</span>
          <span ref={countRef} className="text-orange">
            000
          </span>
        </div>
      </div>

      <div className="absolute bottom-7 left-0 right-0 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-bone/45">
        LOADING THE MISCHIEF
      </div>
    </div>
  );
}
