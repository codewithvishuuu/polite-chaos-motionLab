"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useSite } from "./site-context";

export function ScrollTelemetry() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [level, setLevel] = useState("HERO");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const available = Math.max(1, document.documentElement.scrollHeight - innerHeight);
        setProgress(Math.min(100, Math.round((scrollY / available) * 100)));
        if (pathname === "/") {
          const stages = [
            ["HERO", "#main-content > section:nth-child(1)"],
            ["REEL", "#main-content > section:nth-child(2)"],
            ["WORK", "#main-content > section:nth-child(3)"],
            ["DECK", "#main-content > section:nth-child(4)"],
            ["LAB", "#secret-department-title"],
          ];
          setLevel(stages.reduce((active, [name, selector]) => {
            const el = document.querySelector(selector);
            return el && el.getBoundingClientRect().top <= innerHeight * 0.55 ? name : active;
          }, "HERO"));
        }
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [pathname]);

  if (pathname === "/stories") return null;
  const number = ["HERO", "REEL", "WORK", "DECK", "LAB"].indexOf(level) + 1;
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[9998] h-[2px]">
        <div className="h-full bg-[var(--accent)]" style={{ width: `${progress}%` }} />
      </div>
      {pathname === "/" && progress > 0 ? (
        <div className="pointer-events-none fixed bottom-4 right-4 z-[69] rounded-full border border-ink/10 bg-bone/90 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink/65 max-sm:bottom-16">
          LVL {String(number).padStart(2, "0")} · {level} / {progress}%
        </div>
      ) : null}
    </>
  );
}
