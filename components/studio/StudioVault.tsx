"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { StudioCanvas } from "./StudioCanvas";
import { useSite } from "@/components/site/site-context";
import {
  STUDIO_REMIX_KEY,
  builtInSamples,
  vaultFilters,
} from "@/lib/studio-presets";
import type { SampleCategory, StudioSample } from "@/lib/studio-types";

type Filter = "ALL" | SampleCategory;

export function StudioVault() {
  const { navigate, sound } = useSite();
  const [samples, setSamples] = useState<StudioSample[]>(builtInSamples);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [source, setSource] = useState<"built-in" | "live" | "mixed" | "fallback">("built-in");

  useEffect(() => {
    let alive = true;
    fetch("/api/samples")
      .then((response) => (response.ok ? response.json() : null))
      .then(
        (json: { samples?: StudioSample[]; source?: "live" | "mixed" | "fallback" } | null) => {
          if (!alive || !json) return;
          if (Array.isArray(json.samples) && json.samples.length) {
            setSamples(json.samples);
            setSource(json.source ?? "fallback");
          }
        },
      )
      .catch(() => {
        if (alive) setSource("fallback");
      });
    return () => {
      alive = false;
    };
  }, []);

  const filtered = useMemo(
    () => (filter === "ALL" ? samples : samples.filter((sample) => sample.category === filter)),
    [samples, filter],
  );

  function remix(sample: StudioSample) {
    try {
      window.localStorage.setItem(STUDIO_REMIX_KEY, JSON.stringify(sample));
      sound("tick");
      void navigate("/studio?remix=1");
    } catch {
      void navigate("/studio");
    }
  }

  const sourceLabel =
    source === "live"
      ? "LIVE FEED"
      : source === "mixed"
        ? "LIVE + BUILT-IN"
        : "BUILT-IN SET";

  return (
    <section
      aria-label="Studio inspiration vault"
      className="mx-auto max-w-[1600px] px-4 pb-16 sm:px-6 md:px-8"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter studio samples">
          {vaultFilters.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
              className={`min-h-10 rounded-full border px-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] transition-colors ${
                filter === item
                  ? "border-ink bg-ink text-bone"
                  : "border-ink/25 bg-bone text-ink hover:border-[var(--accent)] hover:text-[var(--accent)]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          {filtered.length} SAMPLES / {sourceLabel}
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((sample) => (
          <article
            key={sample.id}
            className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-ink/15 bg-mist/35 transition-colors hover:border-ink/40"
          >
            <div className="relative p-3">
              <StudioCanvas
                project={sample}
                format="post"
                editable={false}
                maxWidth={420}
                label={`${sample.title} sample artwork`}
              />
              <span className="absolute left-5 top-5 rounded-full border border-ink/10 bg-bone/95 px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-ink shadow-sm">
                {sample.category}
              </span>
            </div>
            <div className="flex flex-1 flex-col gap-1.5 px-4 pb-4">
              <h2 className="display text-2xl leading-none">{sample.title}</h2>
              <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-muted">
                {sample.subtitle}
              </p>
              <p className="line-clamp-2 text-xs leading-relaxed text-ink/65">{sample.prompt}</p>
              <button
                type="button"
                onClick={() => remix(sample)}
                className="mt-3 inline-flex min-h-11 items-center justify-between gap-2 rounded-full border border-ink/25 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] transition-colors hover:border-[var(--accent)] hover:bg-ink hover:text-bone"
              >
                REMIX IN STUDIO
                <ArrowUpRight aria-hidden="true" size={14} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
