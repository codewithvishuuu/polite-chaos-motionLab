"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Asterisk } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
const Arcade = dynamic(() => import("./Arcade").then((module) => module.Arcade), {
  loading: () => <p className="font-mono text-[10px] text-bone/60">OPENING THE ARCADE…</p>,
});

export function SecretDepartment() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const launch = () => setOpen(true);
    window.addEventListener("polite-arcade-open", launch);
    return () => window.removeEventListener("polite-arcade-open", launch);
  }, []);
  return (
    <section aria-labelledby="secret-department-title" className="bg-bone px-3 pb-3 md:px-5 md:pb-5">
      <div className="mx-auto max-w-[1600px]">
        <Reveal>
          <div className="relative overflow-hidden rounded-[20px] bg-ink px-6 py-12 text-bone sm:px-10 md:px-14 md:py-20 lg:px-16 lg:py-24">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-orange/15 blur-3xl"
            />

            <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-16">
              <div>
                <p className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-bone/60">
                  <Asterisk aria-hidden="true" size={14} strokeWidth={2} className="text-orange" />
                  TOP SECRET / DEPT. 04
                </p>
                <h2
                  id="secret-department-title"
                  className="display mt-6 text-[clamp(3.6rem,9.6vw,10.5rem)] leading-[0.83] tracking-[-0.02em] text-bone"
                >
                  <span className="block">SECRET</span>
                  <span className="block">
                    DEPART<span className="text-orange">MENT</span>
                  </span>
                </h2>
              </div>

              <div className="space-y-5 text-[15px] leading-[1.7] text-bone/75 md:text-[17px] lg:pb-2">
                {open ? <><button type="button" onClick={() => setOpen(false)} className="min-h-11 rounded-full border border-bone/30 px-4 font-mono text-[10px] text-bone">← BACK TO THE STUDIO</button><Arcade /></> : <>
                <p>
                  We like to think we build order out of chaos, but it’s usually the other way around.
                  We make the mess first, then find the shape hiding inside it.
                </p>
                <p>
                  If something feels too polished, we probably broke it on purpose and rebuilt it
                  slightly wrong, just enough to feel human.
                </p>
                <button type="button" onClick={() => setOpen(true)} className="min-h-11 rounded-full border border-bone/30 px-5 font-mono text-[10px] font-bold tracking-[0.12em] text-bone transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]">ENTER ARCADE →</button>
                </>}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
