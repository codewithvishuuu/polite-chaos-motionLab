"use client";

import { createContext, useContext } from "react";
import type { Accent, RecipeId } from "@/lib/motion-recipes";
import type { SoundName } from "@/lib/sound";

export type SiteContextValue = {
  introDone: boolean;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  navigate: (href: string) => Promise<void>;
  scrollToTop: () => void;
  accent: Accent;
  setAccent: (accent: Accent) => void;
  sfxEnabled: boolean;
  toggleSfx: () => void;
  sound: (name: SoundName, combo?: number) => void;
  inspectMode: boolean;
  setInspectMode: (enabled: boolean) => void;
  activeRecipeId: RecipeId | null;
  setActiveRecipeId: (id: RecipeId | null) => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  copyLab: (kind: "theme" | "url") => Promise<boolean>;
};

export const SiteContext = createContext<SiteContextValue | null>(null);

export function useSite() {
  const value = useContext(SiteContext);
  if (!value) {
    throw new Error("useSite must be used inside SiteProvider");
  }
  return value;
}
