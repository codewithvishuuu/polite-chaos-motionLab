"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useSite } from "@/components/site/site-context";
import {
  STUDIO_INTENT_KEY,
  featuredReferenceSamples,
  styleEngineById,
} from "@/lib/studio-presets";
import type { ReferenceSample, StudioIntent } from "@/lib/studio-types";

type VaultSource = "loading" | "live" | "fallback";

const sourceLabels: Record<VaultSource, string> = {
  loading: "CURATING LIVE REFERENCES",
  live: "LIVE ANIME REFERENCE FEED",
  fallback: "FEATURED FALLBACK SET",
};

const sourceBadges: Record<ReferenceSample["source"], string> = {
  anilist: "ANILIST",
  jikan: "JIKAN",
  waifu: "WAIFU.IM",
  nekos: "NEKOS.BEST",
  featured: "FEATURED",
};

export function StudioVault() {
  const { navigate, sound } = useSite();
  const [samples, setSamples] = useState<ReferenceSample[]>(featuredReferenceSamples);
  const [source, setSource] = useState<VaultSource>("loading");
  const [failedIds, setFailedIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    let alive = true;
    fetch("/api/samples")
      .then((response) => (response.ok ? response.json() : null))
      .then(
        (json: { samples?: ReferenceSample[]; source?: "live" | "fallback" } | null) => {
          if (!alive) return;
          if (json && Array.isArray(json.samples) && json.samples.length) {
            setSamples(json.samples);
            setSource(json.source === "live" ? "live" : "fallback");
          } else {
            setSamples(featuredReferenceSamples);
            setSource("fallback");
          }
        },
      )
      .catch(() => {
        if (!alive) return;
        setSamples(featuredReferenceSamples);
        setSource("fallback");
      });
    return () => {
      alive = false;
    };
  }, []);

  const visibleSamples = useMemo(() => {
    const healthy = samples.filter((sample) => !failedIds.has(sample.id));
    if (healthy.length) return healthy;
    return featuredReferenceSamples.filter((sample) => !failedIds.has(sample.id));
  }, [samples, failedIds]);

  function markBroken(id: string) {
    setFailedIds((current) => {
      if (current.has(id)) return current;
      const next = new Set(current);
      next.add(id);
      return next;
    });
  }

  function openStudio(intent: StudioIntent, query: string) {
    try {
      window.localStorage.setItem(STUDIO_INTENT_KEY, JSON.stringify(intent));
    } catch {
      // Navigation still works without storage, just without the prefill.
    }
    sound("tick");
    void navigate(`/studio?intent=${query}`);
  }

  function useAsReference(sample: ReferenceSample) {
    openStudio({ referenceImageUrl: sample.imageUrl, source: "reference" }, "reference");
  }

  function remixPrompt(sample: ReferenceSample) {
    openStudio({ prompt: sample.prompt, styleId: sample.styleId, source: "remix" }, "remix");
  }

  return (
    <section
      aria-label="Anime reference vault"
      className="mx-auto max-w-[1600px] px-4 pb-24 sm:px-6 md:px-8 md:pb-28"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-ink/15 pt-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            (REFERENCE VAULT / SFW ANIME &amp; ILLUSTRATION)
          </p>
          <h2 className="display mt-3 text-[clamp(2.6rem,6.5vw,5.8rem)] leading-[0.85]">
            REFERENCE VAULT
          </h2>
        </div>
        <div className="flex flex-col items-start gap-1 pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted sm:items-end">
          <p>
            {visibleSamples.length} REFERENCES / {sourceLabels[source]}
          </p>
          <p className="text-right">HIGH-RES ONLY / SFW</p>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visibleSamples.map((sample) => {
          const engine = styleEngineById(sample.styleId);
          return (
            <article
              key={sample.id}
              data-testid="reference-card"
              data-source={sample.source}
              className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-ink/15 bg-mist/30 transition-colors hover:border-ink/40"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-ink/5">
                <img
                  src={sample.imageUrl}
                  alt={`${sample.title} reference artwork`}
                  loading="lazy"
                  decoding="async"
                  onError={() => markBroken(sample.id)}
                  className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"
                />
                <span className="absolute left-3 top-3 rounded-full border border-ink/10 bg-bone/95 px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-ink shadow-sm">
                  {sourceBadges[sample.source]}
                </span>
                <span className="absolute bottom-3 right-3 rounded-full bg-ink/70 px-2.5 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.12em] text-bone backdrop-blur-sm">
                  {engine.name} STYLE
                </span>
              </div>
              <div className="flex flex-1 flex-col px-4 pb-4 pt-3.5">
                <h3 className="display line-clamp-2 text-[1.45rem] leading-[0.95]">{sample.title}</h3>
                <p className="mt-1.5 truncate font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                  {sample.subtitle}
                </p>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink/65">{sample.prompt}</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => useAsReference(sample)}
                    className="inline-flex min-h-10 items-center justify-center rounded-full border border-ink/25 px-3 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-ink transition-colors hover:border-[var(--accent)] hover:bg-ink hover:text-bone"
                  >
                    USE AS REFERENCE
                  </button>
                  <button
                    type="button"
                    onClick={() => remixPrompt(sample)}
                    className="inline-flex min-h-10 items-center justify-center gap-1 rounded-full bg-ink px-3 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-bone transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                  >
                    REMIX PROMPT <ArrowUpRight aria-hidden="true" size={12} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
