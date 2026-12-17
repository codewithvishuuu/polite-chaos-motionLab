"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ArrowUpRight, Check } from "lucide-react";
import { contactObjects } from "@/lib/data";
import { useSite } from "@/components/site/site-context";
const GravityField = dynamic(() => import("./GravityField").then((module) => module.GravityField));

const EMAIL = "studio@politechaos.com";

export function ContactPlayground() {
  const { sound } = useSite();
  const rootRef = useRef<HTMLElement>(null);
  const stickerRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [objectIndex, setObjectIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [gravity, setGravity] = useState(false);

  useEffect(() => {
    const sequence = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let cursor = 0;
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === sequence[cursor].toLowerCase()) cursor++;
      else cursor = event.key === sequence[0] ? 1 : 0;
      if (cursor === sequence.length) { setGravity(true); cursor = 0; }
    };
    const onGravity = () => setGravity(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("polite-gravity", onGravity);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("polite-gravity", onGravity); };
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => undefined, 0);
    window.clearTimeout(id);
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!rootRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".contact-reveal", {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // DVD-screensaver style motion. Bounce on any wall swaps the object.
  useEffect(() => {
    const el = stickerRef.current;
    if (!el || gravity) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let viewportW = window.innerWidth;
    let viewportH = window.innerHeight;
    let size = el.offsetWidth || 120;

    let x = viewportW * 0.6;
    let y = viewportH * 0.34;

    if (reduce) {
      x = viewportW - size - 28;
      y = Math.min(viewportH * 0.34, viewportH - size - 80);
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      return;
    }

    let vx = (Math.random() > 0.5 ? 1 : -1) * Math.max(120, Math.min(205, viewportW * 0.14));
    let vy = (Math.random() > 0.5 ? 1 : -1) * Math.max(95, Math.min(165, viewportH * 0.19));
    let raf = 0;
    let last = performance.now();

    const handleResize = () => {
      viewportW = window.innerWidth;
      viewportH = window.innerHeight;
      size = el.offsetWidth || 120;
      x = Math.min(Math.max(x, 0), Math.max(0, viewportW - size));
      y = Math.min(Math.max(y, 0), Math.max(0, viewportH - size));
    };

    window.addEventListener("resize", handleResize);

    const tick = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;

      x += vx * delta;
      y += vy * delta;

      let bounced = false;
      if (x <= 0) {
        x = 0;
        vx = Math.abs(vx);
        bounced = true;
      } else if (x + size >= viewportW) {
        x = viewportW - size;
        vx = -Math.abs(vx);
        bounced = true;
      }

      if (y <= 0) {
        y = 0;
        vy = Math.abs(vy);
        bounced = true;
      } else if (y + size >= viewportH) {
        y = viewportH - size;
        vy = -Math.abs(vy);
        bounced = true;
      }

      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;

      if (bounced) {
        setObjectIndex((current) => (current + 1) % contactObjects.length);
        sound("pop");
      }

      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", handleResize);
    };
  }, [gravity, sound]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  }

  return (
    <main id="main-content" className="bg-bone">
      <section
        ref={rootRef}
        aria-labelledby="contact-title"
        className="relative h-[100dvh] min-h-[600px] w-full overflow-hidden bg-bone"
      >
        {gravity ? <GravityField /> : null}
        <div
          ref={stickerRef}
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 top-0 z-20 will-change-transform ${gravity ? "invisible" : ""}`}
          style={{ transform: "translate3d(-999px, -999px, 0)" }}
        >
          <div
            key={objectIndex}
            className="sticker-bounce relative aspect-square w-[clamp(98px,11vw,156px)]"
          >
            {contactObjects.map((object, index) => (
              <Image
                key={object.src}
                src={object.src}
                alt=""
                fill
                sizes="160px"
                draggable={false}
                className={`select-none object-contain drop-shadow-[0_18px_24px_rgba(20,18,17,0.22)] transition-opacity duration-150 ${
                  index === objectIndex ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="relative z-10 mx-auto flex h-full max-w-[1600px] flex-col px-5 pb-14 pt-24 sm:px-8 md:pb-16 md:pt-28">
          <div className="grid flex-1 content-center items-center gap-6 sm:gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)] lg:gap-12">
            <h1
              id="contact-title"
              className="contact-reveal display text-[clamp(3.05rem,8.4vw,8.6rem)] leading-[0.84] tracking-[-0.025em]"
            >
              <span className="block">THINGS</span>
              <span className="block">IN MOTION</span>
              <span className="block">STAY</span>
              <span className="block text-orange">INTERESTING</span>
            </h1>

            <div className="contact-reveal flex flex-col gap-3.5 sm:gap-5 lg:pl-8">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted sm:text-[10px]">
                  FOCUS
                </p>
                <p className="mt-1.5 text-[13px] font-medium leading-[1.5] text-ink sm:text-[15px] md:text-[17px]">
                  Motion Worlds
                  <br />
                  Dream Engineering
                  <br />
                  Strange Branding
                </p>
              </div>

              <div aria-hidden="true" className="h-px w-full bg-ink/10" />

              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted sm:text-[10px]">
                  BASE
                </p>
                <p className="mt-1.5 text-[13px] font-medium leading-[1.5] text-ink sm:text-[15px] md:text-[17px]">
                  Old Harbour District, Oslo
                </p>
              </div>

              <div aria-hidden="true" className="h-px w-full bg-ink/10" />

              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted sm:text-[10px]">
                  SAY HELLO
                </p>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label={`Copy email address ${EMAIL}`}
                  className="group mt-2 inline-flex max-w-full items-center gap-3 text-left"
                >
                  <span className="break-all text-[12px] font-bold uppercase tracking-[0.09em] text-ink underline decoration-ink/25 underline-offset-4 transition-colors duration-300 group-hover:text-orange sm:text-[14px]">
                    STUDIO@POLITECHAOS.COM
                  </span>
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-ink text-bone transition-[background-color,color,transform] duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:rotate-45 group-hover:bg-orange group-hover:text-ink">
                    {copied ? (
                      <Check aria-hidden="true" size={17} strokeWidth={1.8} />
                    ) : (
                      <ArrowUpRight aria-hidden="true" size={17} strokeWidth={1.8} />
                    )}
                  </span>
                </button>
                <p
                  aria-live="polite"
                  className="mt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted"
                >
                  {copied ? "COPIED TO CLIPBOARD" : "CLICK TO COPY"}
                </p>
              </div>

              <div aria-hidden="true" className="h-px w-full bg-ink/10" />

              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted sm:text-[10px]">
                  CREDITS
                </p>
                <p className="mt-1.5 text-[13px] font-medium leading-[1.5] text-ink sm:text-[15px] md:text-[17px]">
                  Created by Vishal Kumar (vvishuuu) / Edition 2025
                </p>
              </div>
            </div>
          </div>

          <footer className="contact-reveal relative z-50 mt-4 flex flex-wrap items-center justify-center gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-ink/70 sm:mt-6 sm:gap-10">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              className="transition-colors duration-300 hover:text-orange"
            >
              INSTAGRAM
            </a>
            <a
              href="https://www.youtube.com/"
              target="_blank"
              rel="noreferrer"
              className="transition-colors duration-300 hover:text-orange"
            >
              YOUTUBE
            </a>
            <a
              href="https://twitter.com/"
              target="_blank"
              rel="noreferrer"
              className="transition-colors duration-300 hover:text-orange"
            >
              TWITTER
            </a>
            <button type="button" aria-pressed={gravity} onClick={() => setGravity((active) => !active)}
              className="min-h-11 rounded-full border border-ink/25 px-3 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]">
              {gravity ? "RESET BOUNCE" : "DROP GRAVITY"}
            </button>
          </footer>
        </div>
      </section>
    </main>
  );
}
