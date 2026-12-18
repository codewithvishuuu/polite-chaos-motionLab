import type {
  ExportFormat,
  Palette,
  PaletteId,
  PromptChip,
  SampleCategory,
  StudioProject,
  StudioSample,
  StudioTemplate,
} from "./studio-types";

export const STUDIO_DRAFT_KEY = "polite-chaos-studio-draft";
export const STUDIO_REMIX_KEY = "polite-chaos-studio-remix";

export const palettes: Palette[] = [
  {
    id: "paper-orange",
    name: "Paper / Orange",
    bg: "#EAEAE2",
    ink: "#141211",
    accent: "#FF5A00",
    accentAlt: "#2434C8",
    muted: "#7A7872",
    accentInk: "#141211",
  },
  {
    id: "charcoal-violet",
    name: "Charcoal / Violet",
    bg: "#141211",
    ink: "#EAEAE2",
    accent: "#9B6BFF",
    accentAlt: "#FF7A59",
    muted: "#8E8A82",
    accentInk: "#141211",
  },
  {
    id: "cream-cobalt",
    name: "Cream / Cobalt",
    bg: "#F4EFE3",
    ink: "#14224F",
    accent: "#2434C8",
    accentAlt: "#FF5A00",
    muted: "#6E6A5E",
    accentInk: "#EAEAE2",
  },
  {
    id: "obsidian-mint",
    name: "Obsidian / Mint",
    bg: "#0B1210",
    ink: "#E7F5EE",
    accent: "#58E0B5",
    accentAlt: "#F5D547",
    muted: "#7E9690",
    accentInk: "#07110D",
  },
];

export function paletteById(id: PaletteId): Palette {
  return palettes.find((palette) => palette.id === id) ?? palettes[0];
}

export const templateMeta: Record<
  StudioTemplate,
  { label: string; code: string; defaultFormat: ExportFormat; promptLead: string }
> = {
  anime: {
    label: "ANIME KEY VISUAL",
    code: "ANM-01",
    defaultFormat: "post",
    promptLead: "anime key visual, cinematic cel-shaded illustration",
  },
  gaming: {
    label: "GAMING CARD",
    code: "GAM-02",
    defaultFormat: "card",
    promptLead: "gaming character card, stylized hero pose, collectible card frame",
  },
  "3d-poster": {
    label: "3D / HARDWARE",
    code: "3D-03",
    defaultFormat: "post",
    promptLead: "3D render poster, studio rim lighting, product hero shot",
  },
  manga: {
    label: "MANGA PANEL",
    code: "MNG-04",
    defaultFormat: "post",
    promptLead: "black and white manga panel, dramatic ink, screentone",
  },
  "event-pass": {
    label: "EVENT PASS",
    code: "EVT-05",
    defaultFormat: "ticket",
    promptLead: "event poster art, bold graphic composition, print-ready",
  },
};

export const exportFormats: { id: ExportFormat; label: string; width: number; height: number }[] = [
  { id: "post", label: "POST 1080×1350", width: 1080, height: 1350 },
  { id: "story", label: "STORY 1080×1920", width: 1080, height: 1920 },
  { id: "wallpaper", label: "WALLPAPER 1920×1080", width: 1920, height: 1080 },
  { id: "ticket", label: "TICKET 1200×500", width: 1200, height: 500 },
  { id: "card", label: "CARD 900×1260", width: 900, height: 1260 },
];

export function formatDimensions(format: ExportFormat) {
  return exportFormats.find((item) => item.id === format) ?? exportFormats[0];
}

export const promptChipGroups: { group: string; chips: PromptChip[] }[] = [
  {
    group: "LIGHT",
    chips: [
      { label: "rim light", text: "hard rim light, glowing edge highlights" },
      { label: "neon dusk", text: "neon dusk backlight, magenta and cyan spill" },
      { label: "paper sun", text: "warm paper sun, soft directional shadows" },
      { label: "blueprint", text: "cold studio key light, blueprint shadows" },
    ],
  },
  {
    group: "MOOD",
    chips: [
      { label: "quiet dread", text: "quiet atmospheric dread, lonely scale" },
      { label: "heroic", text: "heroic kinetic energy, low-angle presence" },
      { label: "melancholy", text: "melancholic stillness, after-rain calm" },
      { label: "mischief", text: "playful mischief, surreal timing" },
    ],
  },
  {
    group: "TEXTURE",
    chips: [
      { label: "halftone", text: "risograph halftone grain, print misregistration" },
      { label: "chrome", text: "liquid chrome reflections, glossy specular" },
      { label: "ink", text: "heavy brush ink, dry screentone" },
      { label: "film", text: "35mm film bloom, soft gate weave" },
    ],
  },
  {
    group: "COMPOSITION",
    chips: [
      { label: "wide city", text: "wide rooftop cityscape, tiny figure, negative space" },
      { label: "close-up", text: "dramatic close-up, eyes catching the light" },
      { label: "isometric", text: "isometric object study, clean technical layout" },
      { label: "diagonal", text: "aggressive diagonal composition, motion streaks" },
    ],
  },
];

const baseEffects = { grain: 45, vignette: 35, speedLines: false, holoFoil: false, tilt3d: false };
const baseStats = { power: 72, speed: 64, strategy: 58, rarity: 70 };
const baseEvent = { date: "24 OCT 2026", time: "19:30", venue: "OSLO / SEADEK", serial: "PC-0426" };

function makeProject(
  id: string,
  template: StudioTemplate,
  overrides: Partial<StudioProject> = {},
): StudioProject {
  return {
    id,
    template,
    title: "UNTITLED SIGNAL",
    subtitle: "A POLITE CHAOS ORIGINAL",
    badge: "KEY VISUAL",
    imageUrl: "",
    referenceImageUrl: "",
    referenceMode: "style-hint",
    paletteId: "paper-orange",
    prompt: "",
    stats: { ...baseStats },
    mangaLayout: "3-panel",
    speechBubbleText: "YOU HEARD THAT TOO?",
    captionText: "PANEL 01 — THE CITY HUMS BACK.",
    eventMeta: { ...baseEvent },
    effects: { ...baseEffects },
    exportFormat: templateMeta[template].defaultFormat,
    ...overrides,
  };
}

export function createProject(overrides: Partial<StudioProject> = {}): StudioProject {
  return makeProject(`studio-${Date.now().toString(36)}`, "anime", overrides);
}

function sample(category: SampleCategory, project: StudioProject): StudioSample {
  return { ...project, category };
}

export const builtInSamples: StudioSample[] = [
  sample(
    "ANIME",
    makeProject("sample-neon-ronin", "anime", {
      title: "NEON RONIN",
      subtitle: "EP. 07 / THE LAST SIGNAL",
      badge: "KEY VISUAL",
      paletteId: "charcoal-violet",
      prompt: "a lone ronin on a neon rooftop, rain-slick city below, glowing katana",
      effects: { ...baseEffects, grain: 55, vignette: 45 },
      exportFormat: "post",
    }),
  ),
  sample(
    "ANIME",
    makeProject("sample-paper-moon", "anime", {
      title: "PAPER MOON",
      subtitle: "A WANDERER ABOVE THE CITY",
      badge: "OVA / 2026",
      paletteId: "paper-orange",
      prompt: "girl floating past paper lanterns, giant cream moon, hand-painted sky",
      effects: { ...baseEffects, grain: 40 },
      exportFormat: "story",
    }),
  ),
  sample(
    "GAMING",
    makeProject("sample-volt-saint", "gaming", {
      title: "VOLT SAINT",
      subtitle: "CLASS / STORMBREAKER",
      badge: "STORMBREAKER",
      paletteId: "charcoal-violet",
      prompt: "storm-armored hero mid-leap, electric arc, holographic trading card",
      stats: { power: 88, speed: 94, strategy: 62, rarity: 82 },
      effects: { ...baseEffects, holoFoil: true, tilt3d: true, grain: 30 },
      exportFormat: "card",
    }),
  ),
  sample(
    "GAMING",
    makeProject("sample-moss-warden", "gaming", {
      title: "MOSS WARDEN",
      subtitle: "CLASS / ROOTBOUND",
      badge: "ROOTBOUND",
      paletteId: "obsidian-mint",
      prompt: "gentle forest guardian built from roots and glass, fireflies, card art",
      stats: { power: 64, speed: 48, strategy: 91, rarity: 76 },
      effects: { ...baseEffects, holoFoil: true, grain: 25 },
      exportFormat: "card",
    }),
  ),
  sample(
    "3D ART",
    makeProject("sample-rim-light-04", "3d-poster", {
      title: "RIM LIGHT 04",
      subtitle: "HARDWARE STUDY / OCTANE",
      badge: "SPECIMEN 04",
      paletteId: "obsidian-mint",
      prompt: "brushed aluminium speaker module, mint rim light, floating studio void",
      effects: { ...baseEffects, grain: 30, vignette: 50 },
      exportFormat: "post",
    }),
  ),
  sample(
    "MANGA",
    makeProject("sample-ink-static", "manga", {
      title: "INK & STATIC",
      subtitle: "CHAPTER 03 / FREQUENCY",
      badge: "PANEL EDIT",
      paletteId: "paper-orange",
      mangaLayout: "3-panel",
      speechBubbleText: "YOU HEARD THAT TOO?",
      captionText: "PANEL 02 — THE CITY HUMS BACK.",
      prompt: "rooftop alarm, transmission tower, dramatic speed lines, ink and screentone",
      effects: { ...baseEffects, speedLines: true, grain: 50, vignette: 20 },
      exportFormat: "post",
    }),
  ),
  sample(
    "MANGA",
    makeProject("sample-midnight-delivery", "manga", {
      title: "MIDNIGHT DELIVERY",
      subtitle: "CHAPTER 01 / ROOFTOP RUN",
      badge: "ONE SHOT",
      paletteId: "cream-cobalt",
      mangaLayout: "2-panel",
      speechBubbleText: "SEVEN MINUTES LEFT.",
      captionText: "PANEL 01 — THE PACKAGE IS BREATHING.",
      prompt: "courier sprinting across rooftops at night, city lights below, manga panel",
      effects: { ...baseEffects, speedLines: true, grain: 35 },
      exportFormat: "card",
    }),
  ),
  sample(
    "EVENT",
    makeProject("sample-afterglow-26", "event-pass", {
      title: "AFTERGLOW / 26",
      subtitle: "POLITE CHAOS LIVE",
      badge: "ALL ACCESS",
      paletteId: "charcoal-violet",
      eventMeta: { date: "24 OCT 2026", time: "19:30", venue: "OSLO / SEADEK", serial: "PC-0426" },
      prompt: "sunset afterglow over a brutalist stage, crowd silhouettes, print poster",
      effects: { ...baseEffects, grain: 40 },
      exportFormat: "ticket",
    }),
  ),
];

export const defaultProject: StudioProject = createProject({
  id: "draft",
  title: "POLITE HORIZON",
  subtitle: "A KEY VISUAL IN THREE ACTS",
  badge: "KEY VISUAL",
  paletteId: "paper-orange",
  prompt: "a small figure on a giant rooftop, burnt orange sun, empty sky, heat haze",
  effects: { ...baseEffects, grain: 45, vignette: 38, tilt3d: true },
});

const surpriseTitles = [
  "POLITE HORIZON",
  "STATIC BLOOM",
  "ROOFTOP SAINT",
  "PAPER SATELLITE",
  "QUIET REACTOR",
  "SUNSET PROTOCOL",
  "SIGNAL / LOST",
  "AFTERGLOW CLUB",
];
const surpriseSubs = [
  "A KEY VISUAL IN THREE ACTS",
  "CHAPTER 02 / NIGHT SHIFT",
  "STUDY IN ORANGE AND NOISE",
  "AN ORIGINAL POLITE CHAOS WORLD",
  "TRANSMISSION FROM THE ROOF",
];
const surpriseBadges = ["KEY VISUAL", "LIMITED RUN", "SPECIMEN 08", "ONE SHOT", "ALL ACCESS"];
const surprisePrompts = [
  "a small figure on a giant rooftop, burnt orange sun, empty sky, heat haze",
  "chrome helmet floating in dark studio void, violet rim light, soft haze",
  "lone commuter running through paper lantern alley, speed lines, manga ink",
  "storm-armored guardian card art, electric arc, holographic foil",
  "brutalist concert hall at dusk, crowd silhouettes, glowing stage",
];

function pick<T>(items: T[], random = Math.random): T {
  return items[Math.floor(random() * items.length) % items.length];
}

function randomStats() {
  return {
    power: 40 + Math.floor(Math.random() * 60),
    speed: 40 + Math.floor(Math.random() * 60),
    strategy: 40 + Math.floor(Math.random() * 60),
    rarity: 30 + Math.floor(Math.random() * 70),
  };
}

export function shuffleLook(project: StudioProject): StudioProject {
  const palette = pick(palettes);
  return {
    ...project,
    paletteId: palette.id,
    mangaLayout: Math.random() > 0.5 ? "3-panel" : "2-panel",
    stats: randomStats(),
    effects: {
      ...project.effects,
      grain: 20 + Math.floor(Math.random() * 50),
      vignette: 10 + Math.floor(Math.random() * 50),
      speedLines: Math.random() > 0.5,
      holoFoil: Math.random() > 0.5,
      tilt3d: Math.random() > 0.4,
    },
  };
}

export function surpriseProject(current: StudioProject): StudioProject {
  const templates: StudioTemplate[] = ["anime", "gaming", "3d-poster", "manga", "event-pass"];
  const template = pick(templates.filter((item) => item !== current.template));
  const palette = pick(palettes);
  return {
    ...current,
    id: `studio-${Date.now().toString(36)}`,
    template,
    title: pick(surpriseTitles),
    subtitle: pick(surpriseSubs),
    badge: pick(surpriseBadges),
    prompt: pick(surprisePrompts),
    paletteId: palette.id,
    imageUrl: "",
    stats: randomStats(),
    mangaLayout: Math.random() > 0.5 ? "3-panel" : "2-panel",
    exportFormat: templateMeta[template].defaultFormat,
    effects: {
      grain: 20 + Math.floor(Math.random() * 50),
      vignette: 10 + Math.floor(Math.random() * 45),
      speedLines: template === "manga" ? true : Math.random() > 0.6,
      holoFoil: template === "gaming" ? true : Math.random() > 0.6,
      tilt3d: Math.random() > 0.4,
    },
  };
}

export function buildSmartPrompt(project: StudioProject, colorHint?: string): string {
  const palette = paletteById(project.paletteId);
  const template = templateMeta[project.template];
  const fragments = [
    template.promptLead,
    project.prompt.trim(),
    project.title ? `title concept: ${project.title}` : "",
    project.subtitle ? `theme: ${project.subtitle}` : "",
    `palette ${palette.name.toLowerCase()} (${palette.bg}, ${palette.ink}, ${palette.accent})`,
    project.effects.speedLines ? "dramatic speed lines" : "",
    project.effects.holoFoil ? "holographic foil accents" : "",
    project.effects.grain > 35 ? "subtle print grain" : "",
    colorHint ? `dominant color accent ${colorHint}` : "",
    "polite chaos editorial poster, sharp composition, no watermark, no text artifacts",
  ].filter(Boolean);
  return fragments.join(", ");
}

export function buildShareCaption(project: StudioProject): string {
  const template = templateMeta[project.template];
  return [
    `${project.title} — ${project.subtitle}`,
    `${template.label} made in the POLITE CHAOS Creative Studio.`,
    project.prompt ? `Prompt: ${project.prompt}` : "",
    `#PoliteChaos #CreativeStudio #${project.template.replace(/[^a-z0-9]/gi, "")}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function categoryToTemplate(category: SampleCategory): StudioTemplate {
  switch (category) {
    case "ANIME":
      return "anime";
    case "GAMING":
      return "gaming";
    case "3D ART":
      return "3d-poster";
    case "MANGA":
      return "manga";
    case "EVENT":
      return "event-pass";
  }
}

export const vaultFilters: Array<"ALL" | SampleCategory> = [
  "ALL",
  "ANIME",
  "GAMING",
  "3D ART",
  "MANGA",
  "EVENT",
];
