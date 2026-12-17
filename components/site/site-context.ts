"use client";

import { createContext, useContext } from "react";

export type SiteContextValue = {
  introDone: boolean;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  navigate: (href: string) => Promise<void>;
  scrollToTop: () => void;
};

export const SiteContext = createContext<SiteContextValue | null>(null);

export function useSite() {
  const value = useContext(SiteContext);
  if (!value) {
    throw new Error("useSite must be used inside SiteProvider");
  }
  return value;
}
