"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Volume2, VolumeX } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const frames = [1, 2, 3, 4, 5, 6].map((number) => `/showreel/showreel-frame-${number}.jpg`);

export function Showreel() {
  const pinRef = useRef<HTMLElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [frame, setFrame] = useState(0);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setFrame((current) => (current + 1) % frames.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = muted;
    if (!muted) {
      audio.play().catch(() => undefined);
    }
  }, [muted]);

  useEffect(() => {
    if (!pinRef.current || !visualRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      const buildTimeline = (startScale: number) => {
        gsap.timeline({
          scrollTrigger: {
            trigger: pinRef.current,
            start: "top top",
            end: () => `+=${window.innerHeight * 1.15}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        }).fromTo(
          visualRef.current,
          { scale: startScale, borderRadius: 24 },
          { scale: 1, borderRadius: 0, ease: "none" },
        );
      };

      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
        buildTimeline(0.84);
      });
      mm.add("(prefers-reduced-motion: no-preference) and (max-width: 767px)", () => {
        buildTimeline(0.88);
      });

      return () => mm.revert();
    }, pinRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={pinRef}
      aria-label="Polite Chaos showreel"
      className="relative h-[100dvh] overflow-hidden bg-ink"
    >
      <div ref={visualRef} className="reel-visual relative h-full w-full bg-ink">
        {frames.map((src, index) => (
          <Image
            key={src}
            src={src}
            alt={index === 0 ? "Polite Chaos showreel still" : ""}
            fill
            priority={index === 0}
            sizes="100vw"
            className={`reel-frame-img pointer-events-none ${index === frame ? "is-active" : ""}`}
          />
        ))}

        <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(20,18,17,0.48)_0%,transparent_24%,transparent_70%,rgba(20,18,17,0.62)_100%)]" />

        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-5 font-mono text-[10px] uppercase tracking-[0.16em] text-bone/85 sm:p-7 md:p-9">
          <div>
            <p>POLITE CHAOS / SHOWREEL 2025</p>
            <p className="mt-1 text-orange">SOUND {muted ? "OFF" : "ON"}</p>
          </div>
          <p className="hidden text-right sm:block">
            DIRECTED BY
            <br />
            THE CHAOS
            <br />
            OSLO — 59.9°N
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMuted((value) => !value)}
          aria-label={muted ? "Unmute showreel" : "Mute showreel"}
          aria-pressed={!muted}
          className="pulse-ring absolute left-1/2 top-1/2 z-30 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-bone/40 bg-bone/90 text-ink backdrop-blur-md transition-[background-color,color,transform] duration-500 hover:scale-105 hover:bg-orange active:scale-95 md:h-24 md:w-24"
        >
          {muted ? (
            <VolumeX aria-hidden="true" size={30} strokeWidth={1.6} />
          ) : (
            <Volume2 aria-hidden="true" size={30} strokeWidth={1.6} />
          )}
        </button>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-4 p-5 font-mono text-[10px] uppercase tracking-[0.16em] text-bone/80 sm:p-7 md:p-9">
          <p className="flex items-center gap-2">
            <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full bg-orange" />
            NOW PLAYING — SEVEN WORLDS, ONE LOOP
          </p>
          <p className="whitespace-nowrap">0{frame + 1} / 06</p>
        </div>
      </div>

      <audio ref={audioRef} src="/showreel/showreel_music.mp3" loop preload="auto" muted={muted} />
    </section>
  );
}
