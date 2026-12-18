"use client";

import { useEffect, useState } from "react";
import { StudioCanvas } from "./StudioCanvas";
import { STUDIO_DRAFT_KEY, defaultProject, templateMeta } from "@/lib/studio-presets";
import type { StudioProject } from "@/lib/studio-types";

export function StudioStory() {
  const [project, setProject] = useState<StudioProject>(defaultProject);
  const [hasDraft, setHasDraft] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STUDIO_DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StudioProject>;
        setProject({ ...defaultProject, ...parsed });
        setHasDraft(true);
      }
    } catch {
      setHasDraft(false);
    }
  }, []);

  const storyProject = { ...project, exportFormat: "story" as const };
  const meta = templateMeta[project.template];

  return (
    <section
      aria-label="Studio story preview"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-ink px-4 pb-8 pt-24 text-bone"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/4 h-[420px] w-[420px] rounded-full bg-[var(--accent)]/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 h-[380px] w-[380px] rounded-full bg-royal/25 blur-[120px]"
      />

      <div
        className="relative flex w-full flex-col items-center"
        style={{ width: "min(100%, calc((100dvh - 285px) * 9 / 16))", minWidth: "240px" }}
      >
        <div className="relative w-full overflow-hidden rounded-[22px] border border-bone/20 shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
          <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex gap-1.5">
            {[0, 1, 2, 3, 4].map((index) => (
              <span
                key={index}
                className={`h-[3px] flex-1 rounded-full ${index === 0 ? "bg-orange" : "bg-bone/35"}`}
              />
            ))}
          </div>
          <StudioCanvas
            project={storyProject}
            format="story"
            editable={false}
            maxWidth={720}
            label={`${project.title} 9:16 studio story`}
          />
        </div>

        <div className="mt-4 flex w-full flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-bone/60">
            {hasDraft ? "ACTIVE STUDIO DRAFT" : "DEFAULT DRAFT"} / 9:16 / {meta.code}
          </p>
          <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-bone/75">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-orange" />
            STUDIO STORY
          </p>
        </div>

        <div className="mt-2 w-full text-center">
          <h1 className="display text-[clamp(1.7rem,5vw,2.8rem)] leading-[0.9] text-bone">
            {project.title || "UNTITLED SIGNAL"}
          </h1>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-bone/60">
            {project.subtitle || "POLITE CHAOS ORIGINAL"}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <a
            href="/studio"
            className="inline-flex min-h-10 items-center justify-center rounded-full bg-bone px-5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-ink transition-colors hover:bg-orange hover:text-ink"
          >
            BACK TO STUDIO
          </a>
          <a
            href="/work"
            className="inline-flex min-h-10 items-center justify-center rounded-full border border-bone/30 px-5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-bone transition-colors hover:border-orange hover:text-orange"
          >
            OPEN VAULT
          </a>
        </div>
      </div>
    </section>
  );
}
