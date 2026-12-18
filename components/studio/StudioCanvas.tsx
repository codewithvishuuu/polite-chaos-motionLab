"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { formatDimensions } from "@/lib/studio-presets";
import type { ExportFormat, StudioProject } from "@/lib/studio-types";
import { renderArtworkToCanvas, type EditableKey, type HitRegion } from "./render";

type StudioCanvasProps = {
  project: StudioProject;
  format?: ExportFormat;
  editable?: boolean;
  onUpdate?: (project: StudioProject) => void;
  className?: string;
  maxWidth?: number;
  label?: string;
};

function getField(project: StudioProject, key: EditableKey): string {
  if (key.startsWith("eventMeta.")) {
    return project.eventMeta[key.slice("eventMeta.".length) as keyof StudioProject["eventMeta"]];
  }
  return project[key as "title" | "subtitle" | "badge" | "speechBubbleText" | "captionText"];
}

function withField(project: StudioProject, key: EditableKey, value: string): StudioProject {
  if (key.startsWith("eventMeta.")) {
    return {
      ...project,
      eventMeta: {
        ...project.eventMeta,
        [key.slice("eventMeta.".length)]: value,
      },
    };
  }
  return { ...project, [key]: value };
}

export function StudioCanvas({
  project,
  format = project.exportFormat,
  editable = false,
  onUpdate,
  className = "",
  maxWidth,
  label,
}: StudioCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const drawToken = useRef(0);
  const [regions, setRegions] = useState<HitRegion[]>([]);
  const [editing, setEditing] = useState<EditableKey | null>(null);
  const dims = formatDimensions(format);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const token = (drawToken.current += 1);
    let cancelled = false;

    const draw = async () => {
      try {
        const nextRegions = await renderArtworkToCanvas(canvas, project, format, { maxWidth });
        if (cancelled || token !== drawToken.current) return;
        if (editable) setRegions(nextRegions);
      } catch {
        // Procedural fallback stays on canvas when the image source is blocked.
      }
    };
    void draw();
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled && token === drawToken.current) void draw();
      });
    }
    return () => {
      cancelled = true;
    };
  }, [project, format, editable, maxWidth]);

  useEffect(() => {
    if (!editable) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setEditing(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editable]);

  useEffect(() => {
    if (!project.effects.tilt3d && tiltRef.current) {
      tiltRef.current.style.transform = "";
    }
  }, [project.effects.tilt3d]);

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!project.effects.tilt3d || event.pointerType !== "mouse") return;
    const el = tiltRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1200px) rotateX(${(-py * 9).toFixed(2)}deg) rotateY(${(px * 11).toFixed(2)}deg) scale(1.012)`;
  }

  function handlePointerLeave() {
    if (tiltRef.current) tiltRef.current.style.transform = "";
  }

  const editingRegion = editing ? regions.find((region) => region.key === editing) : null;

  return (
    <div
      className={`relative w-full ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div
        ref={tiltRef}
        className="relative w-full origin-center transition-transform duration-200 ease-out will-change-transform"
        style={{ transformStyle: "preserve-3d" }}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={label || `${project.title} — ${project.template} artwork preview`}
          className="block h-auto w-full rounded-[14px] shadow-[0_18px_45px_rgba(20,18,17,0.18)]"
          style={{ aspectRatio: `${dims.width} / ${dims.height}` }}
        />
        {editable
          ? regions.map((region) => (
              <button
                key={region.key}
                type="button"
                data-region={region.key}
                aria-label={`Edit ${region.key}`}
                onClick={() => setEditing(region.key)}
                className="absolute z-[4] cursor-text rounded-[6px] border border-transparent transition-[background-color,border-color] hover:border-[var(--accent)] hover:bg-[var(--accent)]/15 focus-visible:border-[var(--accent)]"
                style={{
                  left: `${(region.x / dims.width) * 100}%`,
                  top: `${(region.y / dims.height) * 100}%`,
                  width: `${(region.w / dims.width) * 100}%`,
                  height: `${(region.h / dims.height) * 100}%`,
                }}
              />
            ))
          : null}
        {editable && editing && editingRegion ? (
          <input
            autoFocus
            value={getField(project, editing)}
            onChange={(event) => {
              if (onUpdate) onUpdate(withField(project, editing, event.target.value));
            }}
            onBlur={() => setEditing(null)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === "Escape") {
                event.preventDefault();
                event.currentTarget.blur();
              }
            }}
            aria-label={`Edit ${editing}`}
            className="absolute z-[12] min-h-9 rounded-[6px] border-2 border-[var(--accent)] bg-bone px-2 text-ink shadow-xl outline-none"
            style={{
              left: `${Math.max(0, (editingRegion.x / dims.width) * 100)}%`,
              top: `${(editingRegion.y / dims.height) * 100}%`,
              width: `${Math.max(24, (editingRegion.w / dims.width) * 100)}%`,
              fontSize: "clamp(11px, 1.5vw, 18px)",
              fontFamily: "var(--font-geist-mono), monospace",
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
