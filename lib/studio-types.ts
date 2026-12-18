export type StudioTemplate = "anime" | "gaming" | "3d-poster" | "manga" | "event-pass";

export type PaletteId = "paper-orange" | "charcoal-violet" | "cream-cobalt" | "obsidian-mint";

export type ReferenceMode = "canvas-base" | "style-hint";

export type MangaLayout = "2-panel" | "3-panel";

export type ExportFormat = "post" | "story" | "wallpaper" | "ticket" | "card";

export type SampleCategory = "ANIME" | "GAMING" | "3D ART" | "MANGA" | "EVENT";

export type StudioStats = {
  power: number;
  speed: number;
  strategy: number;
  rarity: number;
};

export type EventMeta = {
  date: string;
  time: string;
  venue: string;
  serial: string;
};

export type StudioEffects = {
  grain: number;
  vignette: number;
  speedLines: boolean;
  holoFoil: boolean;
  tilt3d: boolean;
};

export type StudioProject = {
  id: string;
  template: StudioTemplate;
  title: string;
  subtitle: string;
  badge: string;
  imageUrl: string;
  referenceImageUrl: string;
  referenceMode: ReferenceMode;
  paletteId: PaletteId;
  prompt: string;
  stats: StudioStats;
  mangaLayout: MangaLayout;
  speechBubbleText: string;
  captionText: string;
  eventMeta: EventMeta;
  effects: StudioEffects;
  exportFormat: ExportFormat;
};

export type StudioSample = StudioProject & {
  category: SampleCategory;
};

export type Palette = {
  id: PaletteId;
  name: string;
  bg: string;
  ink: string;
  accent: string;
  accentAlt: string;
  muted: string;
  accentInk: string;
};

export type PromptChip = {
  label: string;
  text: string;
};
