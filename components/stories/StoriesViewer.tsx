"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CircleCta } from "@/components/site/CircleCta";
import { useSite } from "@/components/site/site-context";
import { stories } from "@/lib/data";

const SLIDE_DURATION = 5;

export function StoriesViewer() {
  const { introDone } = useSite();
  const [index, setIndex] = useState(0);
  const fillRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const imageRefs = useRef<Array<HTMLDivElement | null>>([]);
  const progressTweenRef = useRef<gsap.core.Tween | null>(null);
  const zoomTweenRef = useRef<gsap.core.Tween | null>(null);

  const next = useCallback(() => {
    setIndex((current) => (current + 1) % stories.length);
  }, []);

  const prev = useCallback(() => {
    setIndex((current) => (current - 1 + stories.length) % stories.length);
  }, []);

  // Progress bar + slow zoom + auto advance.
  useEffect(() => {
    if (!introDone) return;

    const fills = fillRefs.current.filter(Boolean) as HTMLSpanElement[];
    fills.forEach((fill, fillIndex) => {
      gsap.set(fill, { scaleX: fillIndex < index ? 1 : 0 });
    });

    progressTweenRef.current?.kill();
    zoomTweenRef.current?.kill();

    const activeFill = fills[index];
    if (activeFill) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(activeFill, { scaleX: 1 });
      } else {
        progressTweenRef.current = gsap.to(activeFill, {
          scaleX: 1,
          duration: SLIDE_DURATION,
          ease: "none",
          onComplete: next,
        });
      }
    }

    const activeImage = imageRefs.current[index];
    if (activeImage) {
      gsap.set(activeImage, { scale: 1 });
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        zoomTweenRef.current = gsap.to(activeImage, {
          scale: 1.05,
          duration: SLIDE_DURATION + 0.25,
          ease: "none",
        });
      }
    }

    return () => {
      progressTweenRef.current?.kill();
      zoomTweenRef.current?.kill();
    };
  }, [index, introDone, next]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") prev();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [next, prev]);

  const story = stories[index];

  return (
    <section
      aria-label="Polite Chaos stories"
      className="relative h-[100dvh] w-full select-none overflow-hidden bg-ink text-bone"
    >
      {stories.map((item, itemIndex) => (
        <div
          key={item.image}
          ref={(element) => {
            imageRefs.current[itemIndex] = element;
          }}
          aria-hidden={itemIndex !== index}
          className={`absolute inset-0 transition-opacity duration-700 ease-out ${
            itemIndex === index ? "z-[1] opacity-100" : "z-0 opacity-0"
          }`}
        >
          <Image
            src={item.image}
            alt={itemIndex === index ? `${item.brand} story artwork` : ""}
            fill
            priority={itemIndex === 0}
            sizes="100vw"
            className="pointer-events-none object-cover"
          />
        </div>
      ))}

      <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(20,18,17,0.62)_0%,rgba(20,18,17,0.08)_26%,rgba(20,18,17,0.08)_52%,rgba(20,18,17,0.88)_100%)]" />

      {/* Top progress bars */}
      <div className="pointer-events-none absolute left-1/2 top-[86px] z-30 flex w-[calc(100%-2rem)] max-w-[1240px] -translate-x-1/2 gap-1.5 sm:gap-2 md:top-[94px]">
        {stories.map((item, barIndex) => (
          <span
            key={item.brand}
            className="h-[3px] flex-1 overflow-hidden rounded-full bg-bone/35"
          >
            <span
              ref={(element) => {
                fillRefs.current[barIndex] = element;
              }}
              className="block h-full w-full origin-left scale-x-0 rounded-full bg-orange"
            />
          </span>
        ))}
      </div>

      {/* Platform badge */}
      <div className="absolute left-4 top-[110px] z-30 sm:left-8 md:top-[122px]">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-bone/25 bg-ink/50 py-1.5 pl-1.5 pr-4 text-bone backdrop-blur-md">
          <span className="relative h-8 w-8 flex-none overflow-hidden rounded-full bg-bone">
            <Image src={story.icon} alt="" fill sizes="32px" className="object-cover" />
          </span>
          <span className="text-[11px] font-bold uppercase tracking-[0.13em]">{story.brand}</span>
        </div>
      </div>

      {/* Click / tap zones */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={prev}
        className="absolute inset-y-0 left-0 z-20 w-[34%] cursor-w-resize"
      />
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={next}
        className="absolute inset-y-0 right-0 z-20 w-[66%] cursor-e-resize"
      />

      {/* Bottom-left editorial overlay */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-5 pb-8 sm:px-8 md:px-10 md:pb-10">
        <div className="max-w-[1060px]">
          <p className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-bone/75">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-orange" />
            CREATIVE INDEX
            <span className="text-bone/50">
              / 0{index + 1} — 0{stories.length}
            </span>
          </p>
          <h1
            key={story.headline}
            className="display mt-4 max-w-[1060px] text-[clamp(2.05rem,5.7vw,5.5rem)] leading-[0.9] text-bone drop-shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
          >
            {story.headline}
          </h1>
          <div className="pointer-events-auto mt-6 flex flex-wrap items-center gap-4 md:mt-8">
            <CircleCta href="/work" label="EXPLORE WORK" tone="dark" />
            <a
              href="/stories?mode=studio"
              className="inline-flex min-h-10 items-center justify-center rounded-full border border-bone/30 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-bone transition-colors hover:border-orange hover:bg-orange hover:text-ink"
            >
              PREVIEW STUDIO STORY ↗
            </a>
          </div>
        </div>
      </div>

      {/* Bottom-right controls */}
      <div className="absolute bottom-10 right-8 z-30 hidden items-center gap-3 sm:flex md:right-10">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous story"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-bone/30 bg-ink/30 text-bone backdrop-blur-md transition-colors duration-300 hover:border-orange hover:bg-orange hover:text-ink active:scale-95"
        >
          <ArrowLeft aria-hidden="true" size={19} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next story"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-bone/30 bg-ink/30 text-bone backdrop-blur-md transition-colors duration-300 hover:border-orange hover:bg-orange hover:text-ink active:scale-95"
        >
          <ArrowRight aria-hidden="true" size={19} strokeWidth={1.8} />
        </button>
      </div>
    </section>
  );
}
