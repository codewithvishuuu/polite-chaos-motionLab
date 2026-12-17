"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useSite } from "./site-context";

export function LabControls({ mobile = false }: { mobile?: boolean }) {
  const { inspectMode, setInspectMode, sfxEnabled, toggleSfx, setCommandOpen, sound } = useSite();
  const pill = `inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition-colors hover:border-[var(--accent)] focus-visible:outline ${mobile ? "min-h-11 border-bone/30 text-bone" : "border-ink/25 bg-bone/90 text-ink"}`;
  return (
    <div data-lab-controls className={`items-center gap-1.5 ${mobile ? "flex" : "hidden sm:flex"}`}>
      <button type="button" aria-pressed={inspectMode} onClick={() => { setInspectMode(!inspectMode); sound("tick"); }} className={`${pill} ${inspectMode ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]" : ""}`}>
        {inspectMode ? "INSPECT ON" : "LAB"}
      </button>
      <button type="button" aria-label={sfxEnabled ? "Mute sound effects" : "Enable sound effects"} aria-pressed={sfxEnabled} onClick={toggleSfx} className={pill}>
        {sfxEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />} SFX
      </button>
      <button type="button" onClick={() => setCommandOpen(true)} aria-label="Open command palette" className={pill}>
        ⌘K
      </button>
    </div>
  );
}
