"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { navLinks } from "@/lib/data";
import { Logo } from "./Logo";
import { MenuButton } from "./MenuButton";
import { TransitionLink } from "./TransitionLink";
import { useSite } from "./site-context";
import { LabControls } from "./LabControls";
import { accents, type Accent } from "@/lib/motion-recipes";

function MetaLeft() {
  return (
    <>
      <p>
        <span className="text-bone/45">©</span> POLITE CHAOS / SEADEK STUDIO BLOCK / OSLO
      </p>
      <p>EDITION / LATE VOL. 04</p>
      <p>
        SAY HELLO /{" "}
        <a
          href="mailto:studio@politechaos.com"
          className="text-bone underline decoration-bone/25 underline-offset-4 transition-colors hover:text-orange"
        >
          STUDIO@POLITECHAOS.COM
        </a>
      </p>
      <p>HOTLINE / +47 9824 554301</p>
    </>
  );
}

function MetaRight() {
  return (
    <>
      <p>
        FIELD LOG /{" "}
        <a
          href="https://www.instagram.com/"
          target="_blank"
          rel="noreferrer"
          className="underline decoration-bone/25 underline-offset-4 transition-colors hover:text-orange"
        >
          INSTAGRAM
        </a>{" "}
        /{" "}
        <a
          href="https://www.youtube.com/"
          target="_blank"
          rel="noreferrer"
          className="underline decoration-bone/25 underline-offset-4 transition-colors hover:text-orange"
        >
          YOUTUBE
        </a>
      </p>
      <p>LANGUAGE / HUMAN</p>
      <p>CREDITS / MADE BY VISHAL KUMAR (VVISHUUU) / MWT, OCT.2025</p>
    </>
  );
}

export function MenuOverlay() {
  const { menuOpen, setMenuOpen, accent, setAccent, copyLab, sound } = useSite();
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef<Array<HTMLDivElement | null>>([]);
  const sectionRef = useRef<HTMLDivElement>(null);
  const hasOpenedRef = useRef(false);
  const [copied, setCopied] = useState<"url" | "theme" | null>(null);
  const copy = async (kind: "url" | "theme") => {
    if (await copyLab(kind)) setCopied(kind);
    else setCopied(null);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, setMenuOpen]);

  useEffect(() => {
    const panel = panelRef.current;
    const inner = innerRef.current;
    if (!panel || !inner) return;
    if (menuOpen) hasOpenedRef.current = true;
    if (!menuOpen && !hasOpenedRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(panel, { visibility: menuOpen ? "visible" : "hidden", clipPath: menuOpen ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" });
      gsap.set(inner, { y: 0, opacity: 1 });
      if (menuOpen) closeRef.current?.focus({ preventScroll: true });
      return;
    }

    const ctx = gsap.context(() => {
      const links = linkRefs.current.filter(Boolean) as HTMLDivElement[];
      gsap.killTweensOf([panel, inner, trackRef.current, barRef.current, ...links]);

      if (menuOpen) {
        gsap.set(panel, { visibility: "visible" });
        gsap.set(trackRef.current, { x: 0 });
        gsap.set(barRef.current, { opacity: 0, width: 0 });
        links.forEach((link) => gsap.set(link.querySelector("a"), { color: "#EAEAE2" }));

        const tl = gsap.timeline();
        tl.to(panel, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "power4.inOut" }, 0)
          .fromTo(
            inner,
            { y: 34, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" },
            0.3,
          )
          .fromTo(
            "[data-menu-reveal]",
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, stagger: 0.055, ease: "power3.out" },
            0.4,
          );
        closeRef.current?.focus({ preventScroll: true });
      } else {
        gsap.to(links, { color: "#EAEAE2", duration: 0.2 });
        gsap.to(barRef.current, { opacity: 0, duration: 0.2 });
        const tl = gsap.timeline({ onComplete: () => gsap.set(panel, { visibility: "hidden" }) });
        tl.to(inner, { y: -24, opacity: 0, duration: 0.28, ease: "power2.in" }, 0).to(
          panel,
          { clipPath: "inset(0% 0% 100% 0%)", duration: 0.62, ease: "power4.inOut" },
          0.08,
        );
      }
    }, panel);

    return () => ctx.revert();
  }, [menuOpen]);

  const activateLink = useCallback((index: number) => {
    const link = linkRefs.current[index];
    if (!link) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    linkRefs.current.forEach((other, otherIndex) => {
      if (other && otherIndex !== index) {
        gsap.to(other.querySelector("a"), { color: "#EAEAE2", duration: reduce ? 0 : 0.25, overwrite: true });
      }
    });
    gsap.to(link.querySelector("a"), { color: getComputedStyle(document.documentElement).getPropertyValue("--accent") || "#FF5A00", duration: reduce ? 0 : 0.25, overwrite: true });
    if (window.matchMedia("(min-width: 768px)").matches && barRef.current) {
      gsap.to(barRef.current, {
        x: link.offsetLeft,
        width: link.offsetWidth,
        opacity: 1,
        duration: reduce ? 0 : 0.45,
        ease: "power3.out",
        overwrite: true,
      });
    }
  }, []);

  const deactivateLinks = useCallback(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    linkRefs.current.forEach((link) => {
      if (link) gsap.to(link.querySelector("a"), { color: "#EAEAE2", duration: reduce ? 0 : 0.3, overwrite: true });
    });
    if (barRef.current) gsap.to(barRef.current, { opacity: 0, duration: reduce ? 0 : 0.25, overwrite: true });
  }, []);

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    const track = trackRef.current;
    if (!track) return;
    const normalized = (event.clientX / window.innerWidth) * 2 - 1;
    gsap.to(track, {
      x: normalized * 22,
      duration: 0.7,
      ease: "power3.out",
      overwrite: "auto",
    });
  }

  function handlePointerLeave() {
    if (trackRef.current) {
      gsap.to(trackRef.current, { x: 0, duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.9, ease: "power3.out", overwrite: "auto" });
    }
    deactivateLinks();
  }

  function handleFocusLeave(event: React.FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      deactivateLinks();
    }
  }

  return (
    <div
      ref={panelRef}
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      className="fixed inset-0 z-[80] overflow-y-auto bg-ink text-bone md:overflow-hidden"
      style={{ clipPath: "inset(0% 0% 100% 0%)", visibility: "hidden" }}
    >
      <div
        ref={innerRef}
        className="flex min-h-[100dvh] flex-col px-4 pb-4 pt-4 sm:px-6 md:px-8 md:pb-6 md:pt-6"
      >
        <div className="flex h-[54px] items-center justify-between" data-menu-reveal>
          <Logo />
          <MenuButton
            open
            onClick={() => setMenuOpen(false)}
            buttonRef={closeRef}
            className="min-w-[100px]"
          />
        </div>

        <div className="mt-5 grid flex-1 grid-cols-1 items-center gap-5 md:mt-2 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:gap-8">
          <div
            className="hidden min-w-0 font-mono text-[10px] uppercase leading-[1.8] tracking-[0.13em] text-bone/80 md:flex md:flex-col md:gap-4"
            data-menu-reveal
          >
            <MetaLeft />
          </div>

          <div
            className="relative mx-auto aspect-[3/4] w-[124px] overflow-hidden rounded-[16px] bg-sun shadow-[0_24px_60px_rgba(0,0,0,0.4)] sm:w-[148px] md:w-[180px] md:rounded-[18px]"
            data-menu-reveal
          >
            <Image
              src="/menu/menu_img.jpg"
              alt="The three Polite Chaos studio founders"
              fill
              sizes="180px"
              className="object-cover"
            />
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink/80 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-bone backdrop-blur-sm">
              Founders / 3
            </span>
          </div>

          <div
            className="hidden min-w-0 break-words text-right font-mono text-[10px] uppercase leading-[1.8] tracking-[0.13em] text-bone/80 md:flex md:flex-col md:gap-4"
            data-menu-reveal
          >
            <MetaRight />
          </div>

            <div
              className="grid gap-1.5 text-center font-mono text-[9px] uppercase leading-[1.6] tracking-[0.1em] text-bone/70 md:hidden"
            data-menu-reveal
          >
            <MetaLeft />
            <MetaRight />
            </div>
          </div>

          <div data-menu-reveal className="mt-4 flex flex-wrap items-center justify-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-bone/70 md:mt-2">
            <div className="mb-1 flex w-full justify-center sm:hidden"><LabControls mobile /></div>
            {pathname === "/stories" ? <div className="mb-1 hidden w-full justify-center sm:flex"><LabControls mobile /></div> : null}
            {(Object.keys(accents) as Accent[]).map((name) => (
              <button key={name} type="button" aria-label={`Set ${name} accent`} aria-pressed={accent === name} onClick={() => { setAccent(name); sound("tick"); }} className={`min-h-9 rounded-full border px-3 transition-colors ${accent === name ? "border-[var(--accent)] text-[var(--accent)]" : "border-bone/20 hover:border-bone/70"}`}>
                {name}
              </button>
            ))}
            <button type="button" onClick={() => void copy("url")} className="min-h-9 rounded-full border border-bone/20 px-3 hover:border-bone/70">{copied === "url" ? "LINK COPIED!" : "COPY THEME URL"}</button>
            <button type="button" onClick={() => void copy("theme")} className="min-h-9 rounded-full border border-bone/20 px-3 hover:border-bone/70">{copied === "theme" ? "CSS COPIED!" : "COPY :ROOT CSS"}</button>
          </div>

        <div
          ref={sectionRef}
          data-menu-reveal
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onBlur={handleFocusLeave}
          className="relative mt-4 md:mt-6"
        >
          <div
            ref={trackRef}
            className="relative flex flex-col md:flex-row md:items-end md:justify-between md:gap-5"
          >
            {navLinks.map((link, index) => (
              <div
                key={link.href}
                ref={(element) => {
                  linkRefs.current[index] = element;
                }}
                className="w-fit border-b border-bone/10 md:border-b-0"
                onMouseEnter={() => activateLink(index)}
                onFocus={() => activateLink(index)}
              >
                <TransitionLink
                  href={link.href}
                  className="menu-link block whitespace-nowrap py-0.5 font-display text-[clamp(2.45rem,11vw,3.9rem)] font-black uppercase leading-[0.94] tracking-[-0.015em] text-bone transition-colors focus-visible:text-orange md:py-0 md:text-[clamp(3rem,calc(7.4vw_-_9px),7rem)] lg:text-[clamp(3.4rem,6.55vw,7rem)] md:leading-[0.82]"
                >
                  {link.label}
                </TransitionLink>
              </div>
            ))}
            <span
              ref={barRef}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 hidden h-[5px] w-0 rounded-full bg-orange opacity-0 md:block"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
