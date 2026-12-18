"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Loader2,
  Maximize2,
  RefreshCw,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { TransitionLink } from "@/components/site/TransitionLink";
import {
  STUDIO_DRAFT_KEY,
  STUDIO_HISTORY_KEY,
  STUDIO_INTENT_KEY,
  aspectById,
  aspectRatios,
  buildFullPrompt,
  defaultDraft,
  parseStoredDraft,
  parseStoredVariations,
  promptHasChip,
  quickChips,
  styleEngineById,
  styleEngines,
  styleVariations,
  togglePromptChip,
} from "@/lib/studio-presets";
import type {
  AspectRatioId,
  StudioDraft,
  StudioIntent,
  StyleEngineId,
  Variation,
} from "@/lib/studio-types";

const MAX_STORED_GENERATED = 6;
const MAX_GENERATED_IN_SESSION = 18;

const pill =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-ink/25 bg-bone px-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-ink transition-colors hover:border-[var(--accent)] hover:bg-ink hover:text-bone disabled:pointer-events-none disabled:opacity-50";
const primaryBtn =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-bone transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] disabled:pointer-events-none disabled:opacity-60";
const chipBase =
  "inline-flex min-h-9 items-center justify-center rounded-full border px-3 py-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.12em] transition-colors";
const chipIdle = "border-ink/20 bg-bone text-ink hover:border-[var(--accent)]";
const chipOn = "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]";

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

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    if (!src.startsWith("data:") && !src.startsWith("blob:")) image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("IMAGE_LOAD_FAILED"));
    image.src = src;
  });
}

async function exportArtworkAsPng(src: string) {
  const image = await loadImage(src);
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  if (!width || !height) throw new Error("INVALID_IMAGE_DIMENSIONS");
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("CANVAS_UNAVAILABLE");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, width, height);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("PNG_ENCODE_FAILED"));
    }, "image/png");
  });
}

function addGeneratedVariation(current: Variation[], variation: Variation) {
  const generated = [
    variation,
    ...current.filter((item) => item.source === "generated" && item.id !== variation.id),
  ].slice(0, MAX_GENERATED_IN_SESSION);
  const style = current.filter((item) => item.source === "style");
  return [...generated, ...style];
}

function persistVariations(items: Variation[]) {
  const styles = styleVariations();
  const generated = items.filter((item) => item.source === "generated");
  const attempts = [
    generated.slice(0, MAX_STORED_GENERATED),
    generated.slice(0, 2),
    [],
  ];
  for (const subset of attempts) {
    try {
      window.localStorage.setItem(STUDIO_HISTORY_KEY, JSON.stringify([...subset, ...styles]));
      return;
    } catch {
      // Try a smaller set when storage quota is tight.
    }
  }
}

export function StudioEditor() {
  const [draft, setDraft] = useState<StudioDraft>(defaultDraft);
  const [variations, setVariations] = useState<Variation[]>(() => styleVariations());
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<{
    state: "idle" | "loading" | "done" | "error";
    message: string;
    code?: string;
    retryAfter?: number;
  }>({ state: "idle", message: "" });
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState("");
  const [inspectOpen, setInspectOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const copyTimer = useRef<number | null>(null);

  const activeVariation =
    variations.find((item) => item.id === draft.activeVariationId) ?? variations[0] ?? styleVariations()[0];
  const activeEngine = styleEngineById(activeVariation.styleId);
  const selectedEngine = styleEngineById(draft.styleId);
  const aspect = aspectById(draft.aspect);

  useEffect(() => {
    let nextDraft: StudioDraft = defaultDraft;
    let nextVariations = styleVariations();

    try {
      const storedVariations = parseStoredVariations(window.localStorage.getItem(STUDIO_HISTORY_KEY));
      if (storedVariations) {
        const storedGenerated = storedVariations.filter((item) => item.source === "generated");
        nextVariations = [...storedGenerated, ...styleVariations()];
      }
      const storedDraft = parseStoredDraft(window.localStorage.getItem(STUDIO_DRAFT_KEY));
      if (storedDraft) nextDraft = storedDraft;
    } catch {
      nextDraft = defaultDraft;
      nextVariations = styleVariations();
    }

    if (!nextVariations.some((item) => item.id === nextDraft.activeVariationId)) {
      nextDraft = { ...nextDraft, activeVariationId: `style-${nextDraft.styleId}` };
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const styleParam = params.get("style");
      if (styleParam && styleEngines.some((engine) => engine.id === styleParam)) {
        const engine = styleEngineById(styleParam as StyleEngineId);
        nextDraft = {
          ...nextDraft,
          styleId: engine.id,
          prompt: engine.starterPrompt,
          activeVariationId: `style-${engine.id}`,
        };
      }

      const rawIntent = window.localStorage.getItem(STUDIO_INTENT_KEY);
      if (rawIntent) {
        const intent = JSON.parse(rawIntent) as Partial<StudioIntent>;
        let styleOrPromptApplied = false;
        if (intent.styleId && styleEngines.some((engine) => engine.id === intent.styleId)) {
          nextDraft = { ...nextDraft, styleId: intent.styleId };
          styleOrPromptApplied = true;
        }
        if (typeof intent.prompt === "string" && intent.prompt.trim()) {
          nextDraft = { ...nextDraft, prompt: intent.prompt };
          styleOrPromptApplied = true;
        }
        if (typeof intent.referenceImageUrl === "string" && intent.referenceImageUrl) {
          nextDraft = { ...nextDraft, referenceImageUrl: intent.referenceImageUrl };
        }
        if (styleOrPromptApplied) {
          nextDraft = { ...nextDraft, activeVariationId: `style-${nextDraft.styleId}` };
        }
      }

      if (params.has("intent") || params.has("style") || params.has("remix")) {
        window.history.replaceState(null, "", "/studio");
      }
    } catch {
      // Keep the loaded draft when URL or intent parsing fails.
    }

    setDraft(nextDraft);
    setVariations(nextVariations);
    setReady(true);

    return () => {
      abortRef.current?.abort();
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STUDIO_DRAFT_KEY, JSON.stringify(draft));
      } catch {
        try {
          window.localStorage.setItem(
            STUDIO_DRAFT_KEY,
            JSON.stringify({ ...draft, referenceImageUrl: "" }),
          );
        } catch {
          // Storage is blocked or full; the draft stays in memory.
        }
      }
      try {
        // Clear the pending intent only once the prefilled draft has been saved,
        // so StrictMode's double effect cannot lose it.
        window.localStorage.removeItem(STUDIO_INTENT_KEY);
      } catch {
        // Storage is blocked; the intent was applied in memory.
      }
      persistVariations(variations);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [draft, variations, ready]);

  useEffect(() => {
    if (!inspectOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setInspectOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inspectOpen]);

  const clearFinishedStatus = useCallback(() => {
    setStatus((current) => (current.state === "done" ? { state: "idle", message: "" } : current));
  }, []);

  function selectStyle(id: StyleEngineId) {
    const engine = styleEngineById(id);
    clearFinishedStatus();
    setDraft((current) => {
      const promptIsStarter =
        !current.prompt.trim() || styleEngines.some((item) => item.starterPrompt === current.prompt.trim());
      return {
        ...current,
        styleId: id,
        prompt: promptIsStarter ? engine.starterPrompt : current.prompt,
        activeVariationId: `style-${id}`,
      };
    });
  }

  function selectAspect(id: AspectRatioId) {
    clearFinishedStatus();
    setDraft((current) => ({ ...current, aspect: id }));
  }

  function restoreVariation(variation: Variation) {
    clearFinishedStatus();
    setDraft((current) => ({
      ...current,
      styleId: variation.styleId,
      aspect: variation.aspect,
      prompt: variation.prompt,
      activeVariationId: variation.id,
    }));
  }

  function applyChip(chipText: string) {
    setDraft((current) => ({ ...current, prompt: togglePromptChip(current.prompt, chipText) }));
  }

  function handleReferenceFile(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      if (!dataUrl) return;
      setDraft((current) => ({ ...current, referenceImageUrl: dataUrl }));
    };
    reader.readAsDataURL(file);
  }

  function removeReference() {
    setDraft((current) => ({ ...current, referenceImageUrl: "" }));
  }

  async function generate() {
    if (status.state === "loading") return;
    const ratio = aspectById(draft.aspect);
    const controller = new AbortController();
    abortRef.current = controller;
    setCopied(false);
    setStatus({ state: "loading", message: "Generating artwork / mixing pixels and light…" });
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: buildFullPrompt(draft),
          width: ratio.width,
          height: ratio.height,
          seed: Math.floor(Math.random() * 1000000),
        }),
        signal: controller.signal,
      });
      const json = (await response.json().catch(() => null)) as
        | {
            image?: string;
            provider?: string;
            error?: { code?: string; message?: string; retryAfter?: number };
          }
        | null;
      if (!response.ok || !json?.image) {
        setStatus({
          state: "error",
          message: json?.error?.message || "Generation did not finish. Wait a moment and retry.",
          code: json?.error?.code,
          retryAfter: json?.error?.retryAfter,
        });
        return;
      }
      const variation: Variation = {
        id: `gen-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        imageUrl: json.image,
        prompt: draft.prompt,
        styleId: draft.styleId,
        aspect: draft.aspect,
        createdAt: Date.now(),
        source: "generated",
      };
      setVariations((current) => addGeneratedVariation(current, variation));
      setDraft((current) => ({ ...current, activeVariationId: variation.id }));
      setStatus({
        state: "done",
        message: `Artwork ready / ${(json.provider || "studio").toUpperCase()}`,
      });
    } catch (error) {
      if ((error as Error).name === "AbortError") {
        setStatus({ state: "idle", message: "Generation cancelled." });
        return;
      }
      setStatus({
        state: "error",
        message: "Network error while generating. Check your connection and retry.",
      });
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  }

  function cancelGenerate() {
    abortRef.current?.abort();
  }

  async function copyFullPrompt() {
    const ok = await copyText(buildFullPrompt(draft));
    setCopied(ok);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    if (ok) {
      copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
    }
  }

  async function downloadPng() {
    if (!activeVariation || exporting) return;
    setExporting(true);
    setExportMsg("");
    try {
      const blob = await exportArtworkAsPng(activeVariation.imageUrl);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `polite-chaos-${activeVariation.styleId}-${activeVariation.aspect.replace(":", "x")}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setExportMsg("HD PNG EXPORTED AT FULL RESOLUTION");
    } catch {
      setExportMsg("EXPORT FAILED — PLEASE TRY AGAIN");
    } finally {
      setExporting(false);
    }
  }

  function resetDraft() {
    abortRef.current?.abort();
    try {
      window.localStorage.removeItem(STUDIO_DRAFT_KEY);
      window.localStorage.removeItem(STUDIO_HISTORY_KEY);
    } catch {
      // Ignore storage failures.
    }
    setDraft(defaultDraft);
    setVariations(styleVariations());
    setStatus({ state: "idle", message: "" });
    setCopied(false);
    setExportMsg("");
    setInspectOpen(false);
  }

  return (
    <div className="mx-auto max-w-[1600px]">
      <header className="border-b border-ink/15 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
          <span>(CREATIVE STUDIO / LOCAL DRAFT AUTO-SAVED)</span>
          <span className="hidden sm:inline">CHARACTER ART / STYLE ENGINE / HD EXPORT</span>
        </div>
        <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <h1 className="display text-[clamp(3.2rem,12vw,11.5rem)] leading-[0.78] tracking-[-0.025em]">
            CREATIVE <span className="text-orange">STUDIO</span>
          </h1>
          <div className="flex flex-wrap items-center gap-2.5 md:pb-2">
            <TransitionLink href="/work" className={pill}>
              REFERENCE VAULT <ArrowUpRight aria-hidden="true" size={14} />
            </TransitionLink>
            <button type="button" onClick={resetDraft} className={pill}>
              RESET DRAFT
            </button>
          </div>
        </div>
        <p className="mt-4 max-w-[46rem] text-sm leading-relaxed text-ink/70 sm:text-[15px]">
          Generate high-detail character artwork with six featured-work style engines, match a reference,
          refine the prompt, and export clean full-resolution PNGs.
        </p>
      </header>

      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_420px] xl:grid-cols-[minmax(0,1fr)_460px] xl:gap-8">
        {/* Artwork canvas + variation history */}
        <section aria-label="Artwork canvas" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              (LIVE CANVAS / {activeEngine.name} / {activeVariation.source === "generated" ? "AI VARIATION" : "STYLE REFERENCE"})
            </p>
            <div
              role="group"
              aria-label="Artwork aspect ratio"
              className="flex flex-wrap items-center gap-1.5"
            >
              {aspectRatios.map((ratio) => {
                const active = draft.aspect === ratio.id;
                return (
                  <button
                    key={ratio.id}
                    type="button"
                    data-aspect={ratio.id}
                    aria-pressed={active}
                    onClick={() => selectAspect(ratio.id)}
                    className={`inline-flex min-h-9 items-center rounded-full border px-3 font-mono text-[9px] font-bold uppercase tracking-[0.12em] transition-colors ${
                      active
                        ? "border-ink bg-ink text-bone"
                        : "border-ink/20 bg-bone text-ink hover:border-[var(--accent)]"
                    }`}
                  >
                    {ratio.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 rounded-[26px] border border-ink/15 bg-[#141211] p-3 shadow-[0_24px_60px_rgba(20,18,17,0.12)] sm:p-4">
            <div className="flex justify-center">
              <div
                className="group relative w-full overflow-hidden rounded-[18px] bg-ink"
                style={{
                  aspectRatio: `${aspect.width} / ${aspect.height}`,
                  maxWidth: `calc(min(68vh, 760px) * ${aspect.width / aspect.height})`,
                }}
              >
                <img
                  key={activeVariation.id}
                  data-testid="artwork-preview"
                  src={activeVariation.imageUrl}
                  alt={`${activeEngine.name} artwork preview`}
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.035]"
                />
                <button
                  type="button"
                  data-testid="inspect-artwork"
                  onClick={() => setInspectOpen(true)}
                  aria-label="Inspect full artwork"
                  className="absolute right-3 top-3 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-bone/25 bg-ink/65 px-3 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-bone opacity-100 backdrop-blur-md transition-all duration-300 hover:border-orange hover:text-orange sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                >
                  <Maximize2 aria-hidden="true" size={12} /> INSPECT
                </button>
                <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-ink/65 px-3 py-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-bone backdrop-blur-md">
                  {activeEngine.name} / {activeEngine.styleLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              <span>(VARIATION HISTORY / {String(variations.length).padStart(2, "0")})</span>
              <span>CLICK TO COMPARE OR RESTORE</span>
            </div>
            <div
              data-testid="variation-strip"
              role="group"
              aria-label="Variation history"
              className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1.5"
            >
              {variations.map((variation, index) => {
                const active = variation.id === activeVariation.id;
                return (
                  <button
                    key={variation.id}
                    type="button"
                    data-testid="variation-item"
                    data-variation-id={variation.id}
                    data-source={variation.source}
                    aria-pressed={active}
                    aria-label={`Restore variation ${index + 1}: ${
                      variation.source === "generated" ? "generated artwork" : styleEngineById(variation.styleId).name
                    }`}
                    onClick={() => restoreVariation(variation)}
                    className={`group/thumb relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-ink transition-all duration-300 sm:h-[88px] sm:w-[88px] ${
                      active
                        ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/25"
                        : "border-ink/10 opacity-80 hover:border-ink/40 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={variation.imageUrl}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover/thumb:scale-105"
                    />
                    <span className="absolute bottom-1 left-1 rounded-full bg-ink/80 px-1.5 py-0.5 font-mono text-[7px] font-bold uppercase tracking-[0.1em] text-bone">
                      {variation.source === "generated" ? "AI" : "STYLE"}
                    </span>
                    {active ? (
                      <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent)] text-ink">
                        <Check aria-hidden="true" size={10} strokeWidth={2.6} />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Prompt & style engine panel */}
        <aside className="min-w-0 rounded-[26px] border border-ink/15 bg-mist/35 p-4 sm:p-5">
          <section aria-label="Style engines">
            <div className="flex items-center justify-between gap-3 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
              <span>01 / STYLE ENGINE</span>
              <span className="text-right text-[9px] font-medium normal-case tracking-[0.08em]">
                suffix attached on generate
              </span>
            </div>
            <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
              {styleEngines.map((engine) => {
                const active = draft.styleId === engine.id;
                return (
                  <button
                    key={engine.id}
                    type="button"
                    data-style-engine={engine.id}
                    aria-pressed={active}
                    onClick={() => selectStyle(engine.id)}
                    className={`group/engine overflow-hidden rounded-xl border-2 bg-bone text-left transition-all duration-300 ${
                      active
                        ? "border-[var(--accent)] shadow-[0_8px_22px_rgba(20,18,17,0.12)]"
                        : "border-ink/10 hover:border-ink/35"
                    }`}
                  >
                    <span className="relative block aspect-[16/10] overflow-hidden bg-ink">
                      <img
                        src={engine.image}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover/engine:scale-105"
                      />
                      {active ? (
                        <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-ink shadow-sm">
                          <Check aria-hidden="true" size={11} strokeWidth={2.6} />
                        </span>
                      ) : null}
                    </span>
                    <span className="block px-2.5 py-2">
                      <span className="block truncate font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-ink">
                        {engine.name}
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] leading-snug text-ink/60">
                        {engine.styleLabel}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section aria-label="Prompt" className="mt-5 border-t border-ink/10 pt-5">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="studio-prompt"
                className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted"
              >
                02 / PROMPT
              </label>
              <span className="truncate font-mono text-[9px] uppercase tracking-[0.1em] text-ink/55">
                {selectedEngine.name} / {selectedEngine.styleLabel}
              </span>
            </div>
            <textarea
              id="studio-prompt"
              data-testid="prompt-input"
              rows={4}
              value={draft.prompt}
              onChange={(event) => setDraft((current) => ({ ...current, prompt: event.target.value }))}
              placeholder="Describe your character or scene..."
              className="mt-2.5 w-full resize-y rounded-xl border border-ink/20 bg-bone px-3.5 py-3 text-sm leading-relaxed text-ink outline-none transition-colors placeholder:text-ink/40 focus:border-[var(--accent)]"
            />
            <p className="mt-2.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              QUICK EDIT / REFINE
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {quickChips.map((chip) => {
                const active = promptHasChip(draft.prompt, chip.text);
                return (
                  <button
                    key={chip.label}
                    type="button"
                    data-chip={chip.label}
                    aria-pressed={active}
                    onClick={() => applyChip(chip.text)}
                    className={`${chipBase} ${active ? chipOn : chipIdle}`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </section>

          <section aria-label="Reference image" className="mt-5 border-t border-ink/10 pt-5">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
                03 / REFERENCE IMAGE
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink/55">
                {draft.referenceImageUrl ? "MATCHING ARMED" : "OPTIONAL"}
              </span>
            </div>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              aria-label="Upload reference image"
              className="sr-only"
              onChange={(event) => {
                handleReferenceFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />

            {draft.referenceImageUrl ? (
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-ink/15 bg-bone p-2.5">
                <img
                  src={draft.referenceImageUrl}
                  alt="Reference preview"
                  className="h-16 w-16 shrink-0 rounded-lg border border-ink/10 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-ink">
                    REFERENCE LOADED
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-ink/60">
                    Silhouette, costume and color harmony guide the next generation.
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="inline-flex min-h-8 items-center rounded-full border border-ink/25 px-3 font-mono text-[9px] font-bold uppercase tracking-[0.12em] transition-colors hover:border-[var(--accent)]"
                    >
                      REPLACE
                    </button>
                    <button
                      type="button"
                      data-testid="remove-reference"
                      onClick={removeReference}
                      className="inline-flex min-h-8 items-center gap-1 rounded-full border border-ink/25 px-3 font-mono text-[9px] font-bold uppercase tracking-[0.12em] transition-colors hover:border-[var(--accent)] hover:bg-ink hover:text-bone"
                    >
                      <X aria-hidden="true" size={12} /> REMOVE
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragActive(false);
                  handleReferenceFile(event.dataTransfer.files?.[0]);
                }}
                className={`mt-3 flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition-colors ${
                  dragActive ? "border-[var(--accent)] bg-[var(--accent)]/10" : "border-ink/25 bg-bone/60"
                }`}
              >
                <Upload aria-hidden="true" size={17} className="text-ink/55" />
                <p className="mt-2 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-ink/70">
                  DRAG &amp; DROP REFERENCE IMAGE
                </p>
                <p className="mt-1 text-[11px] text-ink/55">or</p>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="mt-2 inline-flex min-h-9 items-center rounded-full border border-ink/25 bg-bone px-4 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-ink transition-colors hover:border-[var(--accent)] hover:bg-ink hover:text-bone"
                >
                  UPLOAD REFERENCE
                </button>
              </div>
            )}
          </section>

          <section aria-label="Generate and export" className="mt-5 border-t border-ink/10 pt-5">
            {status.state === "loading" ? (
              <div className="flex gap-2">
                <button type="button" disabled className={`${primaryBtn} flex-1`}>
                  <Loader2 aria-hidden="true" size={15} className="animate-spin" /> GENERATING ARTWORK…
                </button>
                <button
                  type="button"
                  data-testid="cancel-generate"
                  onClick={cancelGenerate}
                  className={pill}
                >
                  CANCEL
                </button>
              </div>
            ) : (
              <button
                type="button"
                data-testid="generate-artwork"
                onClick={() => void generate()}
                className={primaryBtn}
              >
                {status.state === "error" ? (
                  <RefreshCw aria-hidden="true" size={15} />
                ) : (
                  <Sparkles aria-hidden="true" size={15} />
                )}
                GENERATE ARTWORK
              </button>
            )}

            <div data-testid="generation-status" role="status" aria-live="polite" className="mt-3">
              {status.state === "loading" ? (
                <div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
                    <div className="studio-shimmer h-full w-1/2 rounded-full bg-[var(--accent)]" />
                  </div>
                  <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                    {status.message}
                  </p>
                </div>
              ) : status.state === "error" ? (
                <div className="rounded-xl border border-[#B8336A]/30 bg-[#B8336A]/[0.06] p-3">
                  <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#B8336A]">
                    {status.code === "RATE_LIMITED" ? "ENGINE BUSY / RATE LIMIT" : "GENERATION NOTICE"}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink/75">{status.message}</p>
                  <button
                    type="button"
                    data-testid="retry-generate"
                    onClick={() => void generate()}
                    className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-ink/25 bg-bone px-3.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] transition-colors hover:border-[var(--accent)] hover:bg-ink hover:text-bone"
                  >
                    <RefreshCw aria-hidden="true" size={12} /> RETRY
                  </button>
                </div>
              ) : status.message ? (
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                  {status.message}
                </p>
              ) : (
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                  {selectedEngine.name} suffix attaches automatically at generation and copy.
                </p>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                data-testid="download-png"
                disabled={exporting}
                onClick={() => void downloadPng()}
                className={pill}
              >
                {exporting ? (
                  <Loader2 aria-hidden="true" size={14} className="animate-spin" />
                ) : (
                  <Download aria-hidden="true" size={14} />
                )}
                {exporting ? "EXPORTING…" : "DOWNLOAD HD PNG"}
              </button>
              <button
                type="button"
                data-testid="copy-prompt"
                onClick={() => void copyFullPrompt()}
                className={pill}
              >
                {copied ? (
                  <Check aria-hidden="true" size={14} />
                ) : (
                  <Copy aria-hidden="true" size={14} />
                )}
                {copied ? "FULL PROMPT COPIED!" : "COPY FULL PROMPT"}
              </button>
            </div>
            {exportMsg ? (
              <p
                data-testid="export-status"
                role="status"
                className="mt-2.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted"
              >
                {exportMsg}
              </p>
            ) : null}
          </section>
        </aside>
      </div>

      {inspectOpen ? (
        <div
          data-testid="inspect-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Artwork inspect view"
          onClick={() => setInspectOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/95 p-4 sm:p-8"
        >
          <button
            type="button"
            aria-label="Close inspect view"
            onClick={() => setInspectOpen(false)}
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-bone/30 bg-ink/60 text-bone backdrop-blur-md transition-colors hover:border-orange hover:bg-orange hover:text-ink"
          >
            <X aria-hidden="true" size={18} />
          </button>
          <img
            src={activeVariation.imageUrl}
            alt={`${activeEngine.name} full artwork inspection`}
            onClick={(event) => event.stopPropagation()}
            className="max-h-full max-w-full rounded-lg object-contain shadow-[0_30px_90px_rgba(0,0,0,0.5)]"
          />
        </div>
      ) : null}
    </div>
  );
}
