"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, Download, Loader2, RefreshCw, Shuffle, Sparkles, Upload, X } from "lucide-react";
import { StudioCanvas } from "./StudioCanvas";
import { exportArtworkBlob } from "./render";
import {
  STUDIO_DRAFT_KEY,
  STUDIO_REMIX_KEY,
  buildShareCaption,
  buildSmartPrompt,
  defaultProject,
  exportFormats,
  formatDimensions,
  palettes,
  paletteById,
  promptChipGroups,
  shuffleLook,
  surpriseProject,
  templateMeta,
} from "@/lib/studio-presets";
import type { PaletteId, ReferenceMode, StudioProject, StudioTemplate } from "@/lib/studio-types";

async function dominantColorFromSrc(src: string): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("REF_LOAD_FAILED"));
    image.src = src;
  });
  const canvas = document.createElement("canvas");
  canvas.width = 24;
  canvas.height = 24;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.drawImage(img, 0, 0, 24, 24);
  const data = ctx.getImageData(0, 0, 24, 24).data;
  let r = 0;
  let g = 0;
  let b = 0;
  let weightSum = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    if (max > 240 && min > 225) continue;
    if (max < 18) continue;
    const weight = 1 + (max - min) / 128;
    r += data[i] * weight;
    g += data[i + 1] * weight;
    b += data[i + 2] * weight;
    weightSum += weight;
  }
  if (!weightSum) return "";
  const hex = (value: number) =>
    Math.round(value / weightSum)
      .toString(16)
      .padStart(2, "0");
  return `#${hex(r)}${hex(g)}${hex(b)}`.toUpperCase();
}

async function copyText(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy path.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

const pill =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-ink/25 bg-bone px-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-ink transition-colors hover:border-[var(--accent)] hover:bg-ink hover:text-bone disabled:pointer-events-none disabled:opacity-50";
const primaryBtn =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-ink px-5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-bone transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] disabled:pointer-events-none disabled:opacity-50";
const chip =
  "inline-flex min-h-10 items-center justify-center rounded-lg border border-ink/20 bg-bone px-3 py-2 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-ink transition-colors hover:border-[var(--accent)]";
const chipActive = "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]";
const fieldInput =
  "w-full rounded-lg border border-ink/20 bg-bone px-3 py-2.5 text-sm text-ink outline-none transition-colors focus:border-[var(--accent)]";

function Panel({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-ink/15 bg-mist/40 p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
        <span>{label}</span>
        {hint ? <span className="text-right text-[9px] font-medium normal-case tracking-[0.08em]">{hint}</span> : null}
      </div>
      {children}
    </section>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-muted">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={fieldInput}
      />
    </label>
  );
}

function Slider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-muted">
        <span>{label}</span>
        <span className="text-ink">{value}</span>
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer accent-[var(--accent)]"
      />
    </label>
  );
}

export function StudioEditor() {
  const [project, setProject] = useState<StudioProject>(defaultProject);
  const [ready, setReady] = useState(false);
  const [colorHint, setColorHint] = useState("");
  const [status, setStatus] = useState<{ state: "idle" | "loading" | "done" | "error"; message: string }>({
    state: "idle",
    message: "",
  });
  const [copied, setCopied] = useState<"" | "smart" | "caption">("");
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => {
    let next: StudioProject = defaultProject;
    try {
      const remix = new URLSearchParams(window.location.search).get("remix");
      if (remix) {
        const raw = window.localStorage.getItem(STUDIO_REMIX_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<StudioProject>;
          next = { ...defaultProject, ...parsed };
          window.localStorage.removeItem(STUDIO_REMIX_KEY);
        }
      } else {
        const raw = window.localStorage.getItem(STUDIO_DRAFT_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<StudioProject>;
          next = { ...defaultProject, ...parsed };
        }
      }
    } catch {
      next = defaultProject;
    }
    setProject(next);
    setReady(true);
    if (next.referenceImageUrl) {
      void dominantColorFromSrc(next.referenceImageUrl)
        .then((hint) => setColorHint(hint))
        .catch(() => setColorHint(""));
    }
    return () => {
      abortRef.current?.abort();
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STUDIO_DRAFT_KEY, JSON.stringify(project));
      } catch {
        try {
          window.localStorage.setItem(
            STUDIO_DRAFT_KEY,
            JSON.stringify({ ...project, imageUrl: "", referenceImageUrl: "" }),
          );
        } catch {
          // Storage is blocked or full; the draft simply stays in memory.
        }
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [project, ready]);

  const update = useCallback((updater: (current: StudioProject) => StudioProject) => {
    setProject((current) => updater(current));
  }, []);

  function handleTemplate(template: StudioTemplate) {
    update((current) => ({
      ...current,
      template,
      exportFormat: templateMeta[template].defaultFormat,
    }));
  }

  function appendChip(text: string) {
    update((current) => {
      const prompt = current.prompt.trim();
      if (prompt.toLowerCase().includes(text.toLowerCase())) return current;
      return { ...current, prompt: prompt ? `${prompt}, ${text}` : text };
    });
  }

  async function generate() {
    if (status.state === "loading") return;
    const smartPrompt = buildSmartPrompt(
      project,
      project.referenceMode === "style-hint" ? colorHint : undefined,
    );
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus({ state: "loading", message: "MIXING PIXELS / WAITING FOR THE ENGINE…" });
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: smartPrompt,
          width: 1024,
          height: 1280,
          seed: Math.floor(Math.random() * 1000000),
        }),
        signal: controller.signal,
      });
      const json = (await response.json().catch(() => null)) as
        | { image?: string; provider?: string; error?: { message?: string; retryable?: boolean } }
        | null;
      if (!response.ok || !json?.image) {
        throw new Error(json?.error?.message || "Generation failed. Please retry.");
      }
      update((current) => ({ ...current, imageUrl: json.image as string }));
      setStatus({ state: "done", message: `ART READY / ${(json.provider || "studio").toUpperCase()}` });
    } catch (error) {
      if ((error as Error).name === "AbortError") {
        setStatus({ state: "idle", message: "GENERATION CANCELLED" });
        return;
      }
      setStatus({
        state: "error",
        message: (error as Error).message || "Generation failed. Please retry.",
      });
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  }

  function cancelGenerate() {
    abortRef.current?.abort();
  }

  function resetDraft() {
    abortRef.current?.abort();
    try {
      window.localStorage.removeItem(STUDIO_DRAFT_KEY);
    } catch {
      // Ignore storage failures.
    }
    setProject(defaultProject);
    setColorHint("");
    setStatus({ state: "idle", message: "" });
    setCopied("");
    setExportMsg("");
  }

  async function handleReferenceFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || "");
      if (!dataUrl) return;
      let hint = "";
      try {
        hint = await dominantColorFromSrc(dataUrl);
      } catch {
        hint = "";
      }
      setColorHint(hint);
      update((current) => ({
        ...current,
        referenceImageUrl: dataUrl,
        imageUrl: current.referenceMode === "canvas-base" ? dataUrl : current.imageUrl,
      }));
    };
    reader.readAsDataURL(file);
  }

  function setReferenceMode(mode: ReferenceMode) {
    update((current) => ({
      ...current,
      referenceMode: mode,
      imageUrl:
        mode === "canvas-base" && current.referenceImageUrl ? current.referenceImageUrl : current.imageUrl,
    }));
  }

  function clearReference() {
    update((current) => ({
      ...current,
      referenceImageUrl: "",
      imageUrl: current.imageUrl === current.referenceImageUrl ? "" : current.imageUrl,
    }));
    setColorHint("");
  }

  async function handleCopy(kind: "smart" | "caption") {
    const text =
      kind === "smart"
        ? buildSmartPrompt(project, project.referenceMode === "style-hint" ? colorHint : undefined)
        : buildShareCaption(project);
    const ok = await copyText(text);
    setCopied(ok ? kind : "");
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(""), 2200);
  }

  async function handleDownload() {
    if (exporting) return;
    setExporting(true);
    setExportMsg("RENDERING PRINT PNG…");
    try {
      const blob = await exportArtworkBlob(project, project.exportFormat);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const slug =
        project.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "") || "studio";
      link.href = url;
      link.download = `${slug}-${project.exportFormat}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
      const dims = formatDimensions(project.exportFormat);
      setExportMsg(`PNG EXPORTED / ${dims.width}×${dims.height}`);
    } catch {
      setExportMsg("EXPORT FAILED — TRY AGAIN");
    } finally {
      setExporting(false);
    }
  }

  const dims = formatDimensions(project.exportFormat);
  const palette = paletteById(project.paletteId);

  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-ink/15 pb-5">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            (CREATIVE STUDIO / LOCAL DRAFT AUTO-SAVED)
          </p>
          <h1 className="display mt-3 text-[clamp(3.1rem,11vw,8.4rem)] leading-[0.8]">
            CREATIVE <span className="text-orange">STUDIO</span>
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href="/work" className={pill}>
            INSPIRATION VAULT ↗
          </a>
          <button type="button" onClick={resetDraft} className={pill}>
            RESET DRAFT
          </button>
        </div>
      </div>
      <p className="mt-4 max-w-[660px] text-sm leading-[1.65] text-ink/70">
        Generate art, set it in editorial templates, edit copy straight on the canvas, and export
        print-ready PNGs. Everything stays in your browser.
      </p>

      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,470px)] lg:items-start">
        {/* Preview column */}
        <div className="min-w-0 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-ink/15 bg-mist/45 p-3 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              <span>LIVE CANVAS / {templateMeta[project.template].label}</span>
              <span>
                {dims.width}×{dims.height} / {project.exportFormat.toUpperCase()}
              </span>
            </div>
            <div className="mx-auto w-full max-w-[560px]">
              <StudioCanvas
                project={project}
                editable
                onUpdate={(next) => setProject(next)}
                label={`${project.title} live artwork`}
              />
            </div>
            <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
              CLICK TEXT ON THE ARTWORK TO EDIT IT
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              data-testid="download-png"
              onClick={handleDownload}
              disabled={exporting}
              className={primaryBtn}
            >
              {exporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
              {exporting ? "EXPORTING…" : "DOWNLOAD PNG"}
            </button>
            <button type="button" onClick={() => void handleCopy("caption")} className={pill}>
              <Copy size={13} />
              {copied === "caption" ? "CAPTION COPIED!" : "COPY SHARE CAPTION"}
            </button>
            <a href="/stories?mode=studio" className={pill}>
              PREVIEW STUDIO STORY ↗
            </a>
          </div>
          <p
            aria-live="polite"
            className="mt-2 min-h-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
          >
            {exportMsg}
          </p>
        </div>

        {/* Controls column */}
        <div className="flex min-w-0 flex-col gap-4">
          <Panel label="01 / TEMPLATE">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {(Object.keys(templateMeta) as StudioTemplate[]).map((template) => (
                <button
                  key={template}
                  type="button"
                  aria-pressed={project.template === template}
                  onClick={() => handleTemplate(template)}
                  className={`${chip} ${project.template === template ? chipActive : ""}`}
                >
                  {templateMeta[template].label}
                </button>
              ))}
            </div>
          </Panel>

          <Panel label="02 / ART DIRECTION">
            <div className="grid grid-cols-2 gap-2">
              {palettes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={project.paletteId === item.id}
                  onClick={() => update((current) => ({ ...current, paletteId: item.id as PaletteId }))}
                  className={`flex items-center gap-2 rounded-lg border bg-bone p-2 text-left transition-colors hover:border-[var(--accent)] ${
                    project.paletteId === item.id ? "border-[var(--accent)] ring-1 ring-[var(--accent)]" : "border-ink/20"
                  }`}
                >
                  <span className="flex flex-none gap-0.5" aria-hidden="true">
                    {[item.bg, item.accent, item.ink].map((color, index) => (
                      <span
                        key={`${item.id}-${index}`}
                        className="h-5 w-3 rounded-[3px] border border-ink/15"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </span>
                  <span className="min-w-0 font-mono text-[9px] font-bold uppercase leading-tight tracking-[0.08em]">
                    {item.name}
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => update((current) => shuffleLook(current))}
                className={pill}
              >
                <Shuffle size={13} /> SHUFFLE LOOK
              </button>
              <button
                type="button"
                onClick={() => {
                  update((current) => surpriseProject(current));
                  setStatus({ state: "idle", message: "" });
                }}
                className={pill}
              >
                <Sparkles size={13} /> SURPRISE ME
              </button>
            </div>
          </Panel>

          <Panel label="03 / PROMPT" hint="SMART PROMPT READY">
            <label className="block">
              <span className="sr-only">Art prompt</span>
              <textarea
                value={project.prompt}
                onChange={(event) => update((current) => ({ ...current, prompt: event.target.value }))}
                rows={3}
                placeholder="Describe the scene, mood, and subject…"
                className={`${fieldInput} resize-y leading-relaxed`}
              />
            </label>
            <div className="mt-3 space-y-3">
              {promptChipGroups.map((group) => (
                <div key={group.group}>
                  <p className="mb-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-muted">
                    {group.group}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {group.chips.map((chipItem) => (
                      <button
                        key={chipItem.label}
                        type="button"
                        onClick={() => appendChip(chipItem.text)}
                        className="min-h-8 rounded-full border border-ink/20 bg-bone px-3 font-mono text-[9px] font-bold uppercase tracking-[0.1em] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        + {chipItem.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {status.state === "loading" ? (
                <button type="button" onClick={cancelGenerate} className={pill}>
                  <X size={14} /> CANCEL GENERATION
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="generate-art"
                  onClick={() => void generate()}
                  className={primaryBtn}
                >
                  {status.state === "error" ? <RefreshCw size={14} /> : <Sparkles size={14} />}
                  {status.state === "error" ? "RETRY GENERATE" : "GENERATE ART"}
                </button>
              )}
              <button type="button" onClick={() => void handleCopy("smart")} className={pill}>
                <Copy size={13} />
                {copied === "smart" ? "SMART PROMPT COPIED!" : "COPY SMART PROMPT"}
              </button>
            </div>
            <p
              role="status"
              aria-live="polite"
              className={`mt-2 min-h-4 break-words font-mono text-[10px] uppercase tracking-[0.1em] ${
                status.state === "error" ? "text-[#B8336A]" : "text-muted"
              }`}
            >
              {status.state === "loading" ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 size={12} className="animate-spin" /> {status.message}
                </span>
              ) : (
                status.message
              )}
            </p>
          </Panel>

          <Panel label="04 / REFERENCE" hint="OPTIONAL">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={(event) => void handleReferenceFile(event)}
              className="sr-only"
              aria-label="Upload reference image"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => fileRef.current?.click()} className={pill}>
                <Upload size={13} /> UPLOAD REFERENCE
              </button>
              {project.referenceImageUrl ? (
                <button type="button" onClick={clearReference} className={pill}>
                  <X size={13} /> CLEAR
                </button>
              ) : null}
            </div>
            {project.referenceImageUrl ? (
              <div className="mt-3 flex items-center gap-3 rounded-lg border border-ink/15 bg-bone p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.referenceImageUrl}
                  alt="Reference upload"
                  className="h-16 w-16 flex-none rounded-md border border-ink/10 object-cover"
                />
                <div className="min-w-0">
                  <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-muted">
                    DOMINANT COLOR HINT
                  </p>
                  <p className="mt-1 flex items-center gap-2 font-mono text-[11px] font-bold">
                    <span
                      aria-hidden="true"
                      className="inline-block h-4 w-4 rounded-full border border-ink/20"
                      style={{ backgroundColor: colorHint || "#141211" }}
                    />
                    {colorHint || "ANALYZING…"}
                  </p>
                </div>
              </div>
            ) : null}
            <div className="mt-3 grid grid-cols-2 gap-2">
              {(
                [
                  { id: "canvas-base", label: "CANVAS BASE" },
                  { id: "style-hint", label: "STYLE HINT" },
                ] as Array<{ id: ReferenceMode; label: string }>
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={project.referenceMode === mode.id}
                  onClick={() => setReferenceMode(mode.id)}
                  className={`${chip} ${project.referenceMode === mode.id ? chipActive : ""}`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              {project.referenceMode === "canvas-base"
                ? "Canvas Base places your upload directly into the artwork frame."
                : "Style Hint keeps the frame free and feeds the dominant color into generation."}
            </p>
          </Panel>

          <Panel label="05 / COPY & DETAILS">
            <div className="grid gap-3">
              <TextField
                label="Title"
                value={project.title}
                onChange={(value) => update((current) => ({ ...current, title: value }))}
              />
              <TextField
                label="Subtitle"
                value={project.subtitle}
                onChange={(value) => update((current) => ({ ...current, subtitle: value }))}
              />
              <TextField
                label="Badge"
                value={project.badge}
                onChange={(value) => update((current) => ({ ...current, badge: value }))}
              />

              {project.template === "gaming" ? (
                <div className="mt-1 grid gap-3">
                  {(
                    [
                      ["power", "POWER"],
                      ["speed", "SPEED"],
                      ["strategy", "STRATEGY"],
                      ["rarity", "RARITY"],
                    ] as const
                  ).map(([key, label]) => (
                    <Slider
                      key={key}
                      label={label}
                      value={project.stats[key]}
                      onChange={(value) =>
                        update((current) => ({
                          ...current,
                          stats: { ...current.stats, [key]: value },
                        }))
                      }
                    />
                  ))}
                </div>
              ) : null}

              {project.template === "manga" ? (
                <div className="mt-1 grid gap-3">
                  <div className="grid grid-cols-2 gap-2">
                    {(["2-panel", "3-panel"] as const).map((layout) => (
                      <button
                        key={layout}
                        type="button"
                        aria-pressed={project.mangaLayout === layout}
                        onClick={() => update((current) => ({ ...current, mangaLayout: layout }))}
                        className={`${chip} ${project.mangaLayout === layout ? chipActive : ""}`}
                      >
                        {layout.toUpperCase()}
                      </button>
                    ))}
                  </div>
                  <TextField
                    label="Speech bubble"
                    value={project.speechBubbleText}
                    onChange={(value) =>
                      update((current) => ({ ...current, speechBubbleText: value }))
                    }
                  />
                  <TextField
                    label="Caption"
                    value={project.captionText}
                    onChange={(value) => update((current) => ({ ...current, captionText: value }))}
                  />
                </div>
              ) : null}

              {project.template === "event-pass" ? (
                <div className="mt-1 grid grid-cols-2 gap-3">
                  <TextField
                    label="Date"
                    value={project.eventMeta.date}
                    onChange={(value) =>
                      update((current) => ({ ...current, eventMeta: { ...current.eventMeta, date: value } }))
                    }
                  />
                  <TextField
                    label="Time"
                    value={project.eventMeta.time}
                    onChange={(value) =>
                      update((current) => ({ ...current, eventMeta: { ...current.eventMeta, time: value } }))
                    }
                  />
                  <TextField
                    label="Venue"
                    value={project.eventMeta.venue}
                    onChange={(value) =>
                      update((current) => ({ ...current, eventMeta: { ...current.eventMeta, venue: value } }))
                    }
                  />
                  <TextField
                    label="Serial"
                    value={project.eventMeta.serial}
                    onChange={(value) =>
                      update((current) => ({ ...current, eventMeta: { ...current.eventMeta, serial: value } }))
                    }
                  />
                </div>
              ) : null}
            </div>
          </Panel>

          <Panel label="06 / EFFECTS">
            <div className="grid gap-4">
              <Slider
                label="GRAIN"
                value={project.effects.grain}
                onChange={(value) =>
                  update((current) => ({ ...current, effects: { ...current.effects, grain: value } }))
                }
              />
              <Slider
                label="VIGNETTE"
                value={project.effects.vignette}
                onChange={(value) =>
                  update((current) => ({ ...current, effects: { ...current.effects, vignette: value } }))
                }
              />
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["speedLines", "SPEED LINES"],
                    ["holoFoil", "HOLO FOIL"],
                    ["tilt3d", "3D TILT"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={project.effects[key]}
                    onClick={() =>
                      update((current) => ({
                        ...current,
                        effects: { ...current.effects, [key]: !current.effects[key] },
                      }))
                    }
                    className={`${chip} ${project.effects[key] ? chipActive : ""}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </Panel>

          <Panel label="07 / EXPORT" hint={`${palette.name.toUpperCase()}`}>
            <label className="block">
              <span className="mb-1.5 block font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-muted">
                OUTPUT FORMAT
              </span>
              <select
                value={project.exportFormat}
                onChange={(event) =>
                  update((current) => ({
                    ...current,
                    exportFormat: event.target.value as StudioProject["exportFormat"],
                  }))
                }
                className="h-11 w-full rounded-lg border border-ink/20 bg-bone px-3 font-mono text-xs font-bold uppercase tracking-[0.1em] outline-none focus:border-[var(--accent)]"
              >
                {exportFormats.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => void handleDownload()} disabled={exporting} className={primaryBtn}>
                <Download size={14} /> DOWNLOAD PNG
              </button>
              <button type="button" onClick={() => void handleCopy("caption")} className={pill}>
                <Copy size={13} />
                {copied === "caption" ? "COPIED!" : "COPY SHARE CAPTION"}
              </button>
              <a href="/stories?mode=studio" className={pill}>
                STUDIO STORY ↗
              </a>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
