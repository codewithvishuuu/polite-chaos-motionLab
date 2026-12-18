"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { projects, navLinks } from "@/lib/data";
import { accents, recipes, type Accent, type RecipeId } from "@/lib/motion-recipes";
import { useSite } from "./site-context";

function matches(text: string, query: string) {
  let offset = 0;
  for (const char of query.toLowerCase()) {
    offset = text.toLowerCase().indexOf(char, offset) + 1;
    if (!offset) return false;
  }
  return true;
}

export function CommandPalette() {
  const { commandOpen, setCommandOpen, setMenuOpen, navigate, setActiveRecipeId, inspectMode,
    setInspectMode, sfxEnabled, toggleSfx, accent, setAccent, copyLab, sound } = useSite();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [copied, setCopied] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const previous = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!commandOpen) return;
    previous.current = document.activeElement as HTMLElement;
    setQuery("");
    setSelected(0);
    input.current?.focus();
    return () => previous.current?.focus();
  }, [commandOpen]);

  const entries = useMemo(() => [
    ...navLinks.map((link) => ({ group: "JUMP TO PAGE", label: link.label === "WORK" ? "Work Archive" : link.label === "STUDIO" ? "Creative Studio" : link.label, run: () => void navigate(link.href) })),
    { group: "STUDIO ACTIONS", label: "Open Creative Studio Editor", run: () => void navigate("/studio") },
    { group: "STUDIO ACTIONS", label: "Open Studio Inspiration Vault", run: () => void navigate("/work") },
    ...projects.map((project) => ({ group: "JUMP TO PAGE", label: project.title, run: () => void navigate(`/work/${project.slug}`) })),
    ...recipes.map((recipe) => ({ group: "INSPECT MOTION RECIPE", label: recipe.title, run: () => setActiveRecipeId(recipe.id as RecipeId) })),
    { group: "LAB ACTIONS", label: inspectMode ? "Disable Inspect Mode" : "Enable Inspect Mode", run: () => setInspectMode(!inspectMode) },
    { group: "LAB ACTIONS", label: sfxEnabled ? "Mute SFX" : "Enable SFX", run: toggleSfx },
    ...(Object.keys(accents) as Accent[]).map((name) => ({ group: "LAB ACTIONS", label: `${name.toUpperCase()} Accent Theme`, run: () => setAccent(name) })),
    { group: "LAB ACTIONS", label: "Copy :root CSS Variables", run: () => void copyLab("theme").then((ok) => setCopied(ok ? "CSS COPIED!" : "COPY UNAVAILABLE")) },
    { group: "LAB ACTIONS", label: "Copy Shareable Theme URL", run: () => void copyLab("url").then((ok) => setCopied(ok ? "LINK COPIED!" : "COPY UNAVAILABLE")) },
    { group: "LAB ACTIONS", label: "Launch Mini-Arcade", run: () => {
      if (window.location.pathname === "/") {
        document.getElementById("secret-department-title")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
        window.dispatchEvent(new Event("polite-arcade-open"));
        return;
      }
      void navigate("/").then(() => {
      document.getElementById("secret-department-title")?.scrollIntoView({ behavior: "smooth" });
      window.dispatchEvent(new Event("polite-arcade-open"));
      });
    } },
    { group: "LAB ACTIONS", label: "Trigger Contact Gravity", run: () => {
      if (window.location.pathname === "/contact") window.dispatchEvent(new Event("polite-gravity"));
      else void navigate("/contact").then(() => window.dispatchEvent(new Event("polite-gravity")));
    } },
  ], [navigate, setActiveRecipeId, inspectMode, setInspectMode, sfxEnabled, toggleSfx, accent, setAccent, copyLab]);
  const filtered = entries.filter((item) => matches(`${item.label} ${item.group}`, query.trim()));
  const active = Math.min(selected, filtered.length - 1);

  function choose(index: number) {
    const entry = filtered[index];
    if (!entry) return;
    sound("tick");
    if (!entry.label.startsWith("Copy ")) { setCommandOpen(false); setMenuOpen(false); }
    entry.run();
  }

  if (!commandOpen) return null;
  return (
    <div className="fixed inset-0 z-[10020] flex items-start justify-center bg-ink/80 px-3 pt-[min(16vh,140px)] backdrop-blur-sm"
      onMouseDown={(event) => { if (event.target === event.currentTarget) setCommandOpen(false); }}>
      <div role="dialog" aria-modal="true" aria-label="Command palette"
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const focusable = [...event.currentTarget.querySelectorAll<HTMLElement>("input, button")];
          const first = focusable[0], last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }}
        className="w-full max-w-[650px] overflow-hidden rounded-xl border border-bone/20 bg-ink text-bone shadow-2xl">
        <div className="flex items-center gap-3 border-b border-bone/20 px-5 py-4">
          <span aria-hidden="true" className="font-mono text-xl text-[var(--accent)]">⌕</span>
          <input ref={input} value={query} onChange={(event) => { setQuery(event.target.value); setSelected(0); setCopied(""); }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") { event.preventDefault(); setSelected((n) => Math.min(n + 1, filtered.length - 1)); }
              if (event.key === "ArrowUp") { event.preventDefault(); setSelected((n) => Math.max(0, n - 1)); }
              if (event.key === "Enter") { event.preventDefault(); choose(active); }
              if (event.key === "Escape") setCommandOpen(false);
            }}
            role="combobox" aria-expanded="true" aria-controls="command-results" aria-activedescendant={filtered[active] ? `command-${active}` : undefined}
            placeholder="SEARCH PAGES, RECIPES, ACTIONS…" aria-label="Search commands"
            className="w-full bg-transparent font-mono text-sm outline-none placeholder:text-bone/40" />
          <button type="button" className="font-mono text-[10px] text-bone/60" onClick={() => setCommandOpen(false)}>ESC</button>
        </div>
        <div id="command-results" role="listbox" className="max-h-[min(60dvh,490px)] overflow-y-auto p-2">
          {filtered.length ? filtered.map((entry, index) => (
            <div key={`${entry.group}-${entry.label}`}>
              {(index === 0 || entry.group !== filtered[index - 1].group) && <p className="px-3 pb-1 pt-3 font-mono text-[9px] uppercase tracking-[0.17em] text-bone/45">{entry.group}</p>}
              <button type="button" id={`command-${index}`} role="option" aria-selected={index === active}
                onMouseEnter={() => setSelected(index)} onClick={() => choose(index)}
                className={`flex min-h-11 w-full items-center justify-between rounded-md px-3 text-left font-mono text-xs ${index === active ? "bg-bone/10 text-[var(--accent)]" : "text-bone/85 hover:bg-bone/10"}`}>
                {entry.label}<span aria-hidden="true" className="text-bone/35">{index === active ? "↵" : "↗"}</span>
              </button>
            </div>
          )) : <p className="px-3 py-8 text-center font-mono text-xs text-bone/60">NO MATCHING COMMANDS</p>}
        </div>
        <div className="flex justify-between border-t border-bone/20 px-5 py-3 font-mono text-[9px] uppercase tracking-widest text-bone/50">
          <span>{copied || "↑ ↓ TO MOVE · ↵ TO SELECT"}</span><span>THEME / {accent}</span>
        </div>
      </div>
    </div>
  );
}
