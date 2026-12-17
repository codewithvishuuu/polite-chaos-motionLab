"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { accents, easings, recipes, type EaseName } from "@/lib/motion-recipes";
import { useSite } from "./site-context";

type Tab = "GSAP / React" | "CSS" | "AI Prompt";
const tabs: Tab[] = ["GSAP / React", "CSS", "AI Prompt"];

export function RecipeDrawer() {
  const { activeRecipeId, setActiveRecipeId, accent, sound } = useSite();
  const [duration, setDuration] = useState(0.65);
  const [ease, setEase] = useState<EaseName>("power3.inOut");
  const [tab, setTab] = useState<Tab>("GSAP / React");
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [replay, setReplay] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const recipe = recipes.find((item) => item.id === activeRecipeId);

  useEffect(() => {
    if (!activeRecipeId) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => previous?.focus();
  }, [activeRecipeId]);

  useEffect(() => {
    if (!activeRecipeId) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const animate = (now: number) => {
      const t = Math.min(1, (now - start) / (duration * 1000));
      setProgress(t);
      if (t < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [activeRecipeId, duration, ease, replay]);

  const curve = useMemo(() => {
    const easing = gsap.parseEase(ease);
    return Array.from({ length: 61 }, (_, index) => {
      const x = index / 60;
      return `${index ? "L" : "M"} ${(20 + x * 260).toFixed(1)} ${(122 - easing(x) * 94).toFixed(1)}`;
    }).join(" ");
  }, [ease]);
  const eased = gsap.parseEase(ease)(progress);
  const motion = useMemo(() => {
    switch (activeRecipeId) {
      case "wave": return { from: "{ xPercent: -100 }", to: "{ xPercent: 0 }", cssFrom: "translateX(-100%)", cssTo: "translateX(0)", hint: "Place an organic SVG path inside the full-screen element and swap routes while it covers the viewport." };
      case "showreel": return { from: "{ scale: 0.84, borderRadius: 24 }", to: "{ scale: 1, borderRadius: 0 }", cssFrom: "scale(0.84)", cssTo: "scale(1)", hint: "Pin the container with ScrollTrigger and scrub this zoom with scrolling." };
      case "folders": return { from: "{ y: 28, rotation: -7 }", to: "{ y: 0, rotation: 3 }", cssFrom: "translateY(28px) rotate(-7deg)", cssTo: "translateY(0) rotate(3deg)", hint: "Apply the lift on hover and keyboard focus, preserving readable folder labels." };
      case "deck": return { from: "{ y: 35, rotation: -9, scale: 0.92 }", to: "{ y: 0, rotation: 0, scale: 1 }", cssFrom: "translateY(35px) rotate(-9deg) scale(.92)", cssTo: "translateY(0) rotate(0) scale(1)", hint: "Stagger a series of cards; pin each while the next enters." };
      case "marquee": return { from: "{ xPercent: -18 }", to: "{ xPercent: 0 }", cssFrom: "translateX(-18%)", cssTo: "translateX(0)", hint: "Scrub the track against scroll progress rather than autoplaying endlessly." };
      case "scatter": return { from: "{ scale: 0.5, rotation: -20, opacity: 0 }", to: "{ scale: 1, rotation: 0, opacity: 1 }", cssFrom: "scale(.5) rotate(-20deg)", cssTo: "scale(1) rotate(0)", hint: "Measure text and arrow bounds before positioning stickers away from them." };
      default: return { from: "{ x: 0, y: 0 }", to: "{ x: 100, y: 100 }", cssFrom: "translate(0, 0)", cssTo: "translate(100px, 100px)", hint: "Use requestAnimationFrame for motion and swap the sticker image at each wall bounce." };
    }
  }, [activeRecipeId]);
  const gsapSnippet = useMemo(() => {
    if (activeRecipeId === "showreel" || activeRecipeId === "marquee") {
      return `gsap.registerPlugin(ScrollTrigger);
const ref = useRef<HTMLDivElement>(null);
useEffect(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = gsap.context(() => {
    gsap.fromTo(ref.current, ${motion.from}, {
      ...${motion.to},
      duration: ${duration.toFixed(2)},
      ease: "${ease}",
      scrollTrigger: {
        trigger: ref.current, start: "top top",
        end: "+=100%", scrub: ${duration.toFixed(2)},
        ${activeRecipeId === "showreel" ? "pin: true," : ""}
      },
    });
  }, ref);
  return () => ctx.revert();
}, []);
// <div ref={ref} style={{ background: "var(--accent, ${accents[accent].color})" }} />`;
    }
    if (activeRecipeId === "wave") {
      return `// The panel contains a full-bleed SVG filled with var(--accent, ${accents[accent].color}).
// Call onCovered when the new route is painted; wait for it before uncovering.
async function transition(panel: HTMLDivElement, onCovered: () => Promise<void>) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    await onCovered(); return;
  }
  await gsap.fromTo(panel, { xPercent: -100 },
    { xPercent: 0, duration: ${duration.toFixed(2)}, ease: "${ease}" });
  await onCovered();
  await new Promise(resolve => setTimeout(resolve, 140));
  await gsap.to(panel, { xPercent: 100, duration: ${duration.toFixed(2)}, ease: "${ease}" });
}`;
    }
    if (activeRecipeId === "dvd") {
      return `const ref = useRef<HTMLDivElement>(null);
const [objectIndex, setObjectIndex] = useState(0);
useEffect(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = ref.current!;
  let x = 0, y = 0, vx = 2, vy = 2, frame = 0;
  const step = () => {
    x += vx; y += vy;
    const hitX = x < 0 || x > innerWidth - el.offsetWidth;
    const hitY = y < 0 || y > innerHeight - el.offsetHeight;
    if (hitX) { vx *= -1; x = Math.max(0, Math.min(x, innerWidth - el.offsetWidth)); }
    if (hitY) { vy *= -1; y = Math.max(0, Math.min(y, innerHeight - el.offsetHeight)); }
    if (hitX || hitY) {
      setObjectIndex(i => (i + 1) % 10);
      gsap.fromTo(el.firstElementChild, { scale: .85 }, { scale: 1, duration: ${duration.toFixed(2)}, ease: "${ease}" });
    }
    el.style.transform = \`translate3d(\${x}px, \${y}px, 0)\`;
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => { cancelAnimationFrame(frame); gsap.killTweensOf(el.firstElementChild); };
}, []);
// <div ref={ref}><img src={\`/objects/obj-\${objectIndex + 1}.png\`} alt="" /></div>
// Accent: var(--accent, ${accents[accent].color})`;
    }
    if (activeRecipeId === "folders") {
      return `function Folder({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);
  const move = (active: boolean) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.to(ref.current, {
      y: active ? -28 : 0, rotation: active ? 3 : 0,
      duration: ${duration.toFixed(2)}, ease: "${ease}", overwrite: true,
    });
  };
  return <button ref={ref} type="button"
    onPointerEnter={() => move(true)} onPointerLeave={() => move(false)}
    onFocus={() => move(true)} onBlur={() => move(false)}
    style={{ borderColor: "var(--accent, ${accents[accent].color})" }}>
    {children}
  </button>;
}`;
    }
    if (activeRecipeId === "deck") {
      return `const ref = useRef<HTMLDivElement>(null);
useEffect(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>(".deck-card", ref.current).forEach((card, i) => {
      if (i === 4) return;
      gsap.fromTo(card, { y: 0, scale: 1 }, {
        y: -26, scale: .92, duration: ${duration.toFixed(2)}, ease: "${ease}",
        scrollTrigger: {
          trigger: card, start: "top top", end: "+=100%",
          scrub: ${duration.toFixed(2)}, pin: true, pinSpacing: false,
        },
      });
    });
  }, ref);
  return () => ctx.revert();
}, []);
// <div ref={ref}>{/* five .deck-card elements */}</div>
// Accent: var(--accent, ${accents[accent].color})`;
    }
    if (activeRecipeId === "scatter") {
      return `// data-sticker: absolute-positioned objects; data-safe: headline and arrow.
const root = ref.current!;
const stickers = [...root.querySelectorAll<HTMLElement>("[data-sticker]")];
const blockers = [...root.querySelectorAll<HTMLElement>("[data-safe]")];
const gap = innerWidth < 640 ? 35 : 21;
const intersects = (a: DOMRect, b: DOMRect) =>
  a.left < b.right + gap && a.right + gap > b.left &&
  a.top < b.bottom + gap && a.bottom + gap > b.top;
for (const sticker of stickers) {
  const area = root.getBoundingClientRect();
  const candidates = Array.from({ length: 30 }, (_, i) => ({
    x: (i % 6) * (area.width - sticker.offsetWidth) / 5,
    y: Math.floor(i / 6) * (area.height - sticker.offsetHeight) / 4,
  }));
  let placed = false;
  for (const { x, y } of candidates) {
    sticker.style.left = \`\${x}px\`;
    sticker.style.top = \`\${y}px\`;
    const box = sticker.getBoundingClientRect();
    if (blockers.every(el => !intersects(box, el.getBoundingClientRect()))) {
      placed = true; break;
    }
  }
  if (!placed) { sticker.style.display = "none"; continue; }
  blockers.push(sticker);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    gsap.fromTo(sticker, { scale: .5, opacity: 0 },
      { scale: 1, opacity: 1, duration: ${duration.toFixed(2)}, ease: "${ease}" });
  }
}
// Sticker accents: var(--accent, ${accents[accent].color})`;
    }
    return `const ref = useRef<HTMLDivElement>(null);
useEffect(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = gsap.context(() => {
    gsap.fromTo(ref.current, ${motion.from},
      { ...${motion.to}, duration: ${duration.toFixed(2)}, ease: "${ease}" });
  }, ref);
  return () => ctx.revert();
}, []);
// <div ref={ref} style={{ background: "var(--accent, ${accents[accent].color})" }} />
// ${motion.hint}`;
  }, [activeRecipeId, motion, duration, ease, accent]);
  const code = useMemo(() => ({
    "GSAP / React": gsapSnippet,
    CSS: activeRecipeId === "wave"
      ? `.motion-recipe { background: var(--accent, ${accents[accent].color});\n  animation: wave ${(duration * 2 + 0.14).toFixed(2)}s ${easings[ease].css} both; }\n@keyframes wave {\n  0% { transform: translateX(-100%); }\n  45%, 55% { transform: translateX(0); }\n  100% { transform: translateX(100%); }\n}\n@media (prefers-reduced-motion: reduce) { .motion-recipe { animation: none; } }`
      : activeRecipeId === "dvd"
        ? `.motion-recipe { background: var(--accent, ${accents[accent].color});\n  animation: bounce ${(duration * 2).toFixed(2)}s ${easings[ease].css} infinite alternate; }\n@keyframes bounce {\n  from { transform: translate(0, 0); }\n  to { transform: translate(100px, 100px); }\n}\n@media (prefers-reduced-motion: reduce) { .motion-recipe { animation: none; } }\n/* CSS-only fallback: use the React recipe for real wall collision and image swaps. */`
        : `.motion-recipe {\n  background: var(--accent, ${accents[accent].color});\n  animation: motion ${duration.toFixed(2)}s ${easings[ease].css} both;\n}\n@keyframes motion {\n  from { transform: ${motion.cssFrom}; ${activeRecipeId === "scatter" ? "opacity: 0;" : ""} }\n  to { transform: ${motion.cssTo}; opacity: 1; }\n}\n@media (prefers-reduced-motion: reduce) {\n  .motion-recipe { animation: none; }\n}\n/* ${motion.hint} */`,
    "AI Prompt": `Build a ${recipe?.title ?? "motion"} interaction: ${recipe?.when ?? ""} Use ${duration.toFixed(2)}s ${ease} easing, var(--accent) (${accent}), accessible keyboard controls, and a static reduced-motion fallback. Keep the original layout unchanged.`,
  }), [duration, ease, recipe, accent, motion, activeRecipeId, gsapSnippet]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code[tab]);
      setCopied(true);
      sound("chime");
      window.setTimeout(() => setCopied(false), 1600);
    } catch { setCopied(false); }
  }

  if (!recipe) return null;
  return (
    <div className="fixed inset-0 z-[10010] bg-ink/65" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveRecipeId(null); }}>
      <aside role="dialog" aria-modal="true" aria-label={`${recipe.title} motion recipe`}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const focusable = [...event.currentTarget.querySelectorAll<HTMLElement>("button, input")];
          const first = focusable[0], last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }}
        className="absolute inset-x-0 bottom-0 max-h-[92dvh] overflow-y-auto rounded-t-2xl bg-bone p-5 text-ink shadow-2xl sm:inset-y-0 sm:left-auto sm:right-0 sm:w-full sm:max-w-[460px] sm:rounded-none sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div><p className="micro text-[var(--accent)]">MOTION LAB / RECIPE {String(recipes.indexOf(recipe) + 1).padStart(2, "0")}</p>
            <h2 className="display mt-3 text-5xl sm:text-6xl">{recipe.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/70">{recipe.when}</p></div>
          <button ref={closeRef} type="button" onClick={() => setActiveRecipeId(null)} className="min-h-11 min-w-11 rounded-full border border-ink/25 font-mono text-xs" aria-label="Close recipe">✕</button>
        </div>
        <div className="relative mt-6 h-36 overflow-hidden rounded-xl bg-ink" aria-label={`${recipe.title} live motion preview`}>
          {activeRecipeId === "wave" ? (
            <svg viewBox="0 0 300 140" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
              <path fill="var(--accent)" d="M -4 0 H 160 Q 185 30 160 70 T 160 140 H -4 Z"
                style={{ transform: `translateX(${(eased - 1) * 180}px)` }} />
            </svg>
          ) : activeRecipeId === "marquee" ? (
            <div className="absolute top-1/2 flex -translate-y-1/2 gap-4 whitespace-nowrap font-display text-5xl font-black text-[var(--accent)]"
              style={{ transform: `translateX(${(eased - 1) * 95}px)` }}>MOTION / CHAOS / MOTION / CHAOS</div>
          ) : activeRecipeId === "deck" || activeRecipeId === "folders" ? (
            <div className="absolute inset-0 flex items-center justify-center">
              {[0, 1, 2].map((index) => <div key={index} className={`absolute h-20 w-28 rounded-xl border border-bone/50 ${activeRecipeId === "folders" ? "bg-[#D8C8AA]" : "bg-[var(--accent)]"}`}
                style={{ transform: `translateX(${(index - 1) * eased * 34}px) rotate(${(index - 1) * eased * 12}deg) translateY(${(1 - eased) * 26}px)` }} />)}
            </div>
          ) : activeRecipeId === "scatter" ? (
            <div className="absolute inset-0 flex items-center justify-center gap-4">
              {[0, 1, 2].map((index) => <span key={index} className="relative h-14 w-14"
                style={{ transform: `translate(${(index - 1) * eased * 25}px, ${Math.abs(index - 1) * eased * -15}px) rotate(${(index - 1) * eased * 24}deg) scale(${0.5 + eased * 0.5})` }}>
                <Image src={`/objects/obj-${index + 1}.png`} alt="" fill sizes="56px" className="object-contain" />
              </span>)}
            </div>
          ) : activeRecipeId === "dvd" ? (
            <span className="absolute h-16 w-16" style={{
              left: `${4 + Math.abs(eased <= 0.5 ? eased * 2 : (1 - eased) * 2) * 70}%`,
              top: `${8 + Math.abs(eased <= 0.5 ? eased * 2 : (1 - eased) * 2) * 40}%`,
              transform: `rotate(${eased * 180}deg)`,
            }}>
              <Image src="/objects/obj-1.png" alt="" fill sizes="64px" className="object-contain" />
            </span>
          ) : activeRecipeId === "showreel" ? (
            <div className="absolute inset-0 overflow-hidden" style={{ transform: `scale(${0.84 + eased * 0.16})`, borderRadius: `${(1 - eased) * 24}px` }}>
              <Image src="/showreel/showreel-frame-1.jpg" alt="" fill sizes="460px" className="object-cover" />
            </div>
          ) : (
            <div className="absolute top-1/2 h-14 w-28 -translate-y-1/2 rounded-xl border-2 border-bone/50 bg-[var(--accent)]"
              style={{ left: `${Math.max(0, Math.min(100, eased * 62))}%`, transform: `translateY(-50%) rotate(${(eased - 0.5) * 12}deg) scale(${activeRecipeId === "showreel" ? 0.84 + eased * 0.16 : 1})` }} />
          )}
          <span className="absolute bottom-2 left-3 font-mono text-[9px] text-bone/65">LIVE / {recipe.detail}</span>
          <button type="button" onClick={() => setReplay((n) => n + 1)} className="absolute bottom-2 right-2 rounded-full border border-bone/40 px-3 py-1 font-mono text-[10px] text-bone">REPLAY</button>
        </div>
        <label className="mt-6 flex justify-between font-mono text-[10px] uppercase tracking-widest">
          <span>DURATION</span><span>{duration.toFixed(2)}s</span>
        </label>
        <input aria-label="Motion duration" className="mt-3 w-full accent-[var(--accent)]" type="range" min="0.2" max="1.5" step="0.05" value={duration} onChange={(event) => setDuration(Number(event.target.value))} />
        <p className="mb-2 mt-4 font-mono text-[10px] uppercase tracking-widest">EASING</p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(easings) as EaseName[]).map((name) => (
            <button key={name} type="button" aria-pressed={ease === name} onClick={() => setEase(name)}
              className={`min-h-11 rounded-full border px-3 font-mono text-[10px] ${ease === name ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]" : "border-ink/20"}`}>{name}</button>
          ))}
        </div>
        <svg viewBox="0 0 300 150" className="mt-4 w-full rounded-lg border border-ink/10 bg-white" role="img" aria-label={`${ease} easing curve at ${(progress * 100).toFixed(0)} percent progress`}>
          <path d="M 20 122 H 280 M 20 122 V 12" stroke="#DCDCD4" fill="none" />
          <path d={curve} stroke="var(--accent)" strokeWidth="2.5" fill="none" />
          <circle cx={20 + progress * 260} cy={122 - eased * 94} r="5" fill="#141211" />
          <text x="20" y="141" fontSize="9" fill="#7A7872">0</text><text x="270" y="141" fontSize="9" fill="#7A7872">1s</text>
        </svg>
        <div className="mt-5 flex gap-1 border-b border-ink/15" role="tablist" aria-label="Recipe output">
          {tabs.map((name) => <button key={name} type="button" role="tab" aria-selected={tab === name}
            onClick={() => { setTab(name); setCopied(false); }}
            className={`min-h-11 flex-1 border-b-2 font-mono text-[10px] ${tab === name ? "border-[var(--accent)]" : "border-transparent text-muted"}`}>{name}</button>)}
        </div>
        <pre className="mt-3 max-h-44 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-ink p-4 font-mono text-[11px] leading-relaxed text-bone">{code[tab]}</pre>
        <button type="button" onClick={() => void copy()} className="mt-3 min-h-11 w-full rounded-full bg-[var(--accent)] font-mono text-[11px] font-bold text-[var(--accent-ink)]">
          {copied ? "COPIED!" : `COPY ${tab.toUpperCase()}`}
        </button>
      </aside>
    </div>
  );
}
