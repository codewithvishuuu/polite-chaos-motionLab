"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { TransitionLink } from "@/components/site/TransitionLink";
import { useSite } from "@/components/site/site-context";

const answers = [
  { name: "linear", why: "Steady velocity: every moment covers the same distance." },
  { name: "power3.inOut", why: "A slow start and finish frame a quick, decisive middle." },
  { name: "expo.out", why: "A fast launch eases gently into its destination." },
  { name: "back.out(1.7)", why: "It overshoots, then settles back with spring-like character." },
] as const;
const pick = () => Math.floor(Math.random() * answers.length);
const randomSticker = () => ({ image: 1 + Math.floor(Math.random() * 10), x: 5 + Math.random() * 77, y: 5 + Math.random() * 55, bonus: Math.random() < 0.25 });

export function Arcade() {
  const { accent, sound } = useSite();
  const [game, setGame] = useState<"rush" | "quiz">("rush");
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(15);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [maxCombo, setMaxCombo] = useState(1);
  const [combo, setCombo] = useState(1);
  const [sticker, setSticker] = useState(randomSticker);
  const lastHit = useRef(0);
  const [round, setRound] = useState(0);
  const [answer, setAnswer] = useState(pick);
  const [chosen, setChosen] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [progress, setProgress] = useState(0);
  const [replay, setReplay] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    try { setBest(Number(window.localStorage.getItem("polite-arcade-best")) || 0); } catch { /* Private browsing. */ }
  }, []);
  useEffect(() => {
    if (!running || game !== "rush") return;
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    const spawn = window.setInterval(() => setSticker(randomSticker()), 850);
    return () => { clearInterval(timer); clearInterval(spawn); };
  }, [running, game]);
  useEffect(() => {
    if (running && seconds === 0) {
      setRunning(false);
      sound("chime");
      if (score > best) {
        setBest(score);
        try { window.localStorage.setItem("polite-arcade-best", String(score)); } catch { /* Private browsing. */ }
      }
    }
  }, [seconds, running, score, best, sound]);
  useEffect(() => {
    if (game !== "quiz") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setProgress(1); return; }
    const started = performance.now();
    let frame = 0;
    const animate = (now: number) => {
      const t = Math.min(1, (now - started) / 1100);
      setProgress(t);
      if (t < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [answer, replay, game, round]);

  function startRush() {
    setSeconds(15); setScore(0); setCombo(1); setMaxCombo(1); setSticker(randomSticker()); setRunning(true); lastHit.current = 0;
  }
  function hit() {
    if (!running) return;
    const now = performance.now();
    const next = now - lastHit.current < 1200 ? Math.min(3, combo + 1) : 1;
    lastHit.current = now;
    setCombo(next); setMaxCombo((current) => Math.max(current, next));
    setScore((current) => current + (sticker.bonus ? 3 : 1) * next);
    setSticker(randomSticker());
    sound("pop", next);
  }
  function download() {
    const canvas = document.createElement("canvas");
    canvas.width = 1200; canvas.height = 630;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#141211"; ctx.fillRect(0, 0, 1200, 630);
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent") || "#FF5A00";
    ctx.lineWidth = 12; ctx.strokeRect(34, 34, 1132, 562);
    ctx.fillStyle = "#EAEAE2"; ctx.font = "bold 38px Arial"; ctx.fillText("POLITE CHAOS ARCADE", 90, 132);
    ctx.fillStyle = ctx.strokeStyle; ctx.font = "bold 156px Impact, Arial"; ctx.fillText(String(score).padStart(3, "0"), 90, 330);
    ctx.font = "bold 38px Arial"; ctx.fillText(rank, 90, 415);
    ctx.fillStyle = "#EAEAE2"; ctx.font = "26px Arial";
    ctx.fillText(`COMBO ×${maxCombo}   /   ${new Date().toLocaleDateString()}`, 90, 502);
    const link = document.createElement("a");
    link.download = "polite-chaos-arcade.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }
  function nextQuiz() {
    setChosen(null);
    if (round === 4) { setRound(5); sound("chime"); return; }
    setRound((n) => n + 1); setAnswer(pick); setReplay((n) => n + 1);
  }
  const rank = score >= 60 ? "ARCADE LEGEND" : score >= 25 ? "MOTION ACE" : "CHAOS CADET";
  const easing = answers[answer].name === "linear" ? (t: number) => t : gsap.parseEase(answers[answer].name);
  const curve = Array.from({ length: 51 }, (_, i) =>
    `${i ? "L" : "M"} ${10 + i * 4.4} ${(115 - easing(i / 50) * 88).toFixed(1)}`).join(" ");
  const button = "min-h-11 rounded-full border border-bone/35 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-bone transition-colors hover:border-[var(--accent)]";

  return (
    <div id="polite-arcade" className="w-full max-w-[580px] text-bone">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => { setGame("rush"); setRunning(false); }} aria-pressed={game === "rush"} className={`${button} ${game === "rush" ? "border-[var(--accent)] text-[var(--accent)]" : ""}`}>STICKER RUSH</button>
        <button type="button" onClick={() => { setGame("quiz"); setRunning(false); }} aria-pressed={game === "quiz"} className={`${button} ${game === "quiz" ? "border-[var(--accent)] text-[var(--accent)]" : ""}`}>GUESS THE EASING</button>
      </div>
      {game === "rush" ? (
        <>
          <div className="mt-5 flex justify-between font-mono text-[11px] uppercase text-bone/75"><span>SCORE {score} · BEST {best}</span><span>{seconds}S · COMBO ×{combo}</span></div>
          <div className="relative mt-3 h-[240px] overflow-hidden rounded-xl border border-bone/20 bg-bone/5">
            {running ? (
              <button type="button" onClick={hit} aria-label={sticker.bonus ? "Hit bonus sticker for three points" : "Hit sticker"}
                className="absolute h-[68px] w-[68px] touch-manipulation rounded-full transition-[left,top] duration-150"
                style={{ left: `${sticker.x}%`, top: `${sticker.y}%`, boxShadow: sticker.bonus ? "0 0 0 3px var(--accent), 0 0 30px var(--accent)" : "none" }}>
                <Image src={`/objects/obj-${sticker.image}.png`} alt="" fill sizes="68px" className="object-contain" />
              </button>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                <p className="display text-4xl">{seconds === 0 ? rank : "15 SECONDS. PURE CHAOS."}</p>
                <p className="font-mono text-[10px] text-bone/70">{seconds === 0 ? `SCORE ${score} / MAX COMBO ×${maxCombo}` : "TAP STICKERS · BONUS RINGS = +3 · CHAIN HITS FOR ×3"}</p>
                <button type="button" onClick={startRush} className={`${button} border-[var(--accent)]`}>{seconds === 0 ? "PLAY AGAIN" : "START GAME"}</button>
              </div>
            )}
          </div>
          {seconds === 0 && !running ? <div className="mt-3 flex flex-wrap gap-2"><button type="button" className={button} onClick={download}>DOWNLOAD SCORE CARD (PNG)</button><TransitionLink href="/contact" className={`${button} inline-flex items-center`}>LET’S TALK ↗</TransitionLink></div> : null}
        </>
      ) : (
        <div className="mt-5">
          <p className="font-mono text-[11px] uppercase text-bone/75">ROUND {Math.min(round + 1, 5)} / 5 · {correct} CORRECT</p>
          {round < 5 ? (
            <>
              <div className="relative mt-4 h-28 overflow-hidden rounded-xl border border-bone/20 bg-bone/5">
                {reducedMotion ? (
                  <svg viewBox="0 0 240 130" className="h-full w-full" role="img" aria-label="Unlabeled easing curve for the current round">
                    <path d="M 10 115 H 230" stroke="#EAEAE2" opacity=".3" />
                    <path d={curve} stroke="var(--accent)" strokeWidth="3" fill="none" />
                  </svg>
                ) : <>
                  <div className="absolute left-5 right-5 top-1/2 h-px bg-bone/30" />
                  <span className="absolute top-[calc(50%-8px)] h-4 w-4 rounded-full bg-[var(--accent)]"
                    style={{ left: `calc(20px + (100% - 56px) * ${easing(progress)})` }} />
                </>}
              </div>
              <button type="button" className={`${button} mt-3`} onClick={() => setReplay((n) => n + 1)}>REPLAY MOTION</button>
              <div className="mt-4 grid grid-cols-2 gap-2">{answers.map((option, index) => (
                <button type="button" key={option.name} disabled={chosen !== null} onClick={() => { setChosen(index); if (index === answer) { setCorrect((n) => n + 1); sound("pop"); } else sound("tick"); }}
                  className={`${button} ${chosen !== null && index === answer ? "border-[var(--accent)] text-[var(--accent)]" : ""}`}>{option.name}</button>
              ))}</div>
              {chosen !== null && <div className="mt-4">
                <p className="font-mono text-[11px]">{chosen === answer ? "CORRECT" : `IT WAS ${answers[answer].name.toUpperCase()}`} — {answers[answer].why}</p>
                <svg viewBox="0 0 240 130" className="mt-2 h-24 w-full rounded-lg bg-bone/5" role="img" aria-label={`Revealed ${answers[answer].name} easing curve`}>
                  <path d="M 10 115 H 230" stroke="#EAEAE2" opacity=".3" />
                  <path d={curve} stroke="var(--accent)" strokeWidth="3" fill="none" />
                </svg>
                <button type="button" onClick={nextQuiz} className={`${button} mt-3 border-[var(--accent)]`}>{round === 4 ? "SEE RESULTS" : "NEXT ROUND"}</button>
              </div>}
            </>
          ) : <div className="mt-8 text-center"><p className="display text-5xl">MOTION ACE</p><p className="mt-3 font-mono text-xs">{correct} / 5 CURVES CORRECT</p><button type="button" className={`${button} mt-5`} onClick={() => { setRound(0); setCorrect(0); setChosen(null); setAnswer(pick); }}>PLAY AGAIN</button></div>}
        </div>
      )}
      <span className="sr-only">Current accent: {accent}</span>
    </div>
  );
}
