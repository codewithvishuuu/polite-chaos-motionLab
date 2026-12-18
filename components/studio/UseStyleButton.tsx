"use client";

import { useSite } from "@/components/site/site-context";
import { STUDIO_INTENT_KEY, styleEngineById } from "@/lib/studio-presets";
import type { StyleEngineId, StudioIntent } from "@/lib/studio-types";

type UseStyleButtonProps = {
  styleId: StyleEngineId;
  prompt?: string;
  className?: string;
};

const baseClass =
  "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-ink/25 bg-bone px-4 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-ink transition-colors hover:border-[var(--accent)] hover:bg-orange hover:text-ink";

export function UseStyleButton({ styleId, prompt, className = "" }: UseStyleButtonProps) {
  const { navigate, sound } = useSite();
  const engine = styleEngineById(styleId);

  function openStudio() {
    const intent: StudioIntent = {
      styleId,
      prompt: prompt || engine.starterPrompt,
      source: "style",
    };
    try {
      window.localStorage.setItem(STUDIO_INTENT_KEY, JSON.stringify(intent));
    } catch {
      // Navigation still works without storage, just without the style prefill.
    }
    sound("tick");
    void navigate("/studio?intent=style");
  }

  return (
    <button
      type="button"
      data-testid="use-style-in-studio"
      data-style-engine={styleId}
      onClick={openStudio}
      className={`${baseClass} ${className}`.trim()}
    >
      USE STYLE IN STUDIO <span aria-hidden="true">→</span>
    </button>
  );
}
