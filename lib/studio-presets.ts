import type {
  AspectRatio,
  AspectRatioId,
  PromptChip,
  ReferenceSample,
  StudioDraft,
  StyleEngine,
  StyleEngineId,
  Variation,
} from "./studio-types";

export const STUDIO_DRAFT_KEY = "polite-chaos-studio-draft";
export const STUDIO_HISTORY_KEY = "polite-chaos-studio-history";
export const STUDIO_INTENT_KEY = "polite-chaos-studio-intent";

export const styleEngines: StyleEngine[] = [
  {
    id: "citychild",
    name: "CITYCHILD",
    styleLabel: "Editorial Cel-Shaded",
    image: "/featured-work/work-1.jpg",
    imageAlt:
      "Citychild style reference: a girl with black bangs and glowing red eyes before a crowd of blue faces",
    starterPrompt:
      "a sharp-eyed girl with chin-length black bangs and glowing red eyes, standing before a crowd of blue-lit faces, dark city architecture",
    styleSuffix:
      "editorial cel-shaded character illustration, bold ink contours, hard diagonal cast shadows, luminous crimson eyes, teal and burnt orange color harmony, risograph paper grain, dramatic low-angle close-up, 35mm editorial poster lens, high-detail graphic novel finish, no text, no watermark",
  },
  {
    id: "chrome-saint",
    name: "CHROME SAINT",
    styleLabel: "Liquid Chrome 3D",
    image: "/featured-work/work-2.jpg",
    imageAlt:
      "Chrome Saint style reference: a polished liquid-chrome figure with a bowed helmet on a warm yellow backdrop",
    starterPrompt:
      "a faceless armored saint with a bowed chrome helmet, liquid metal surfaces bending and pooling into reflections, sculpted shoulder plates",
    styleSuffix:
      "liquid chrome 3D sculpture, mirror-polished dark metal shader, warm amber studio seamless backdrop, glossy specular reflections, subsurface metallic sheen, softbox rim light, 85mm studio lens, octane render, ultra-detailed surfaces, subtle film grain, no text, no watermark",
  },
  {
    id: "gunmetal-dream",
    name: "G-DREAM",
    styleLabel: "Noir Tactical 3D",
    image: "/featured-work/work-3.jpg",
    imageAlt:
      "G-Dream style reference: a stern man in round cyber glasses and a moustache aiming a tactical camera against red",
    starterPrompt:
      "a close-up of a stern man in round dual-lens cyber glasses and a heavy moustache, aiming a matte tactical camera cannon, deep red haze",
    styleSuffix:
      "moody noir tactical 3D character render, gunmetal and olive palette against deep crimson haze, hard cyan rim lighting, anodized metal and matte polymer materials, shallow depth of field, anamorphic 50mm lens, volumetric atmosphere, cinematic color grade, ultra-fine surface detail, no text, no watermark",
  },
  {
    id: "stoneface",
    name: "STONEFACE",
    styleLabel: "Fragmented Mosaic",
    image: "/featured-work/work-4.jpg",
    imageAlt:
      "Stoneface style reference: a portrait dissolving into angular stone and camouflage mosaic fragments",
    starterPrompt:
      "a fragmented portrait assembled from angular stone shards, camouflage plates and broken geometric mosaic pieces, one piercing eye visible",
    styleSuffix:
      "fragmented geometric mosaic character portrait, angular stone and camouflage fragment assembly, olive khaki and pale parchment palette, stippled risograph texture, crisp hard-edged planes, deconstructed sculptural collage, editorial art print composition, flat studio lighting, museum-quality detail, no text, no watermark",
  },
  {
    id: "amber-cloak",
    name: "AMBER CLOAK",
    styleLabel: "Matte Clay / Vinyl 3D",
    image: "/featured-work/work-5.jpg",
    imageAlt:
      "Amber Cloak style reference: a focused character in a vivid red-orange fur scarf and charcoal cloak on yellow",
    starterPrompt:
      "a focused young character with an intense stare, wrapped in a bold red-orange fur scarf and heavy charcoal cloak, sunlit yellow backdrop",
    styleSuffix:
      "smooth matte vinyl 3D character render, Pixar-grade stylized sculpt, soft clay-like skin shading, bold amber tangerine and pale citron color contrast, glowing rim light, clean seamless studio backdrop, soft area lights, 85mm portrait lens, subtle subsurface scattering, ultra-clean high-detail finish, no text, no watermark",
  },
  {
    id: "paper-blade",
    name: "PAPER BLADE",
    styleLabel: "Action Stylized 3D",
    image: "/featured-work/work-6.jpg",
    imageAlt:
      "Paper Blade style reference: a masked ninja in a pink hoodie crouched in a dynamic stance with a short blade",
    starterPrompt:
      "a masked ninja in a folded pink hoodie and pink headband, crouched in a dynamic battle stance, gripping a short steel blade with both hands",
    styleSuffix:
      "action stylized 3D character render, crisp folded-cloth and glossy plastic materials, vibrant pink and deep charcoal palette, sharp studio key light, cool edge highlights, dynamic low-angle hero pose, shallow cinematic depth of field, 35mm action lens, high-detail game cinematic finish, charcoal studio void backdrop, no text, no watermark",
  },
];

export const styleEngineIds: StyleEngineId[] = styleEngines.map((engine) => engine.id);

export function styleEngineById(id: StyleEngineId): StyleEngine {
  return styleEngines.find((engine) => engine.id === id) ?? styleEngines[0];
}

export function isStyleEngineId(value: unknown): value is StyleEngineId {
  return typeof value === "string" && styleEngineIds.includes(value as StyleEngineId);
}

export const aspectRatios: AspectRatio[] = [
  { id: "4:5", label: "4:5 Portrait", width: 1024, height: 1280 },
  { id: "1:1", label: "1:1 Square", width: 1024, height: 1024 },
  { id: "9:16", label: "9:16 Vertical", width: 864, height: 1536 },
  { id: "16:9", label: "16:9 Wallpaper", width: 1536, height: 864 },
];

export function aspectById(id: AspectRatioId): AspectRatio {
  return aspectRatios.find((ratio) => ratio.id === id) ?? aspectRatios[0];
}

export function isAspectRatioId(value: unknown): value is AspectRatioId {
  return typeof value === "string" && aspectRatios.some((ratio) => ratio.id === value);
}

export const quickChips: PromptChip[] = [
  {
    label: "Change Lighting",
    text: "dramatic cinematic lighting, strong rim light and soft volumetric haze",
  },
  {
    label: "Chrome Material",
    text: "polished liquid chrome materials, mirror-like specular reflections",
  },
  {
    label: "Close-up Portrait",
    text: "tight close-up portrait framing, face and eyes as the focal point",
  },
  {
    label: "Dark Studio BG",
    text: "dark charcoal studio background, seamless backdrop falloff",
  },
  {
    label: "More Dramatic",
    text: "more dramatic contrast, bold chiaroscuro shadows, heightened mood",
  },
  {
    label: "Action Pose",
    text: "dynamic action pose, mid-motion energy, expressive silhouette",
  },
];

export function styleVariations(): Variation[] {
  return styleEngines.map((engine) => ({
    id: `style-${engine.id}`,
    imageUrl: engine.image,
    prompt: engine.starterPrompt,
    styleId: engine.id,
    aspect: "4:5",
    createdAt: 0,
    source: "style",
  }));
}

export const defaultDraft: StudioDraft = {
  styleId: "citychild",
  aspect: "4:5",
  prompt: styleEngineById("citychild").starterPrompt,
  referenceImageUrl: "",
  activeVariationId: "style-citychild",
};

export const featuredReferenceSamples: ReferenceSample[] = styleEngines.map((engine) => ({
  id: `featured-${engine.id}`,
  title: engine.name,
  subtitle: `POLITE CHAOS / ${engine.styleLabel.toUpperCase()}`,
  imageUrl: engine.image,
  styleId: engine.id,
  prompt: engine.starterPrompt,
  source: "featured",
}));

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function promptHasChip(prompt: string, chipText: string) {
  const pattern = new RegExp(`(?:^|,\\s*)${escapeRegExp(chipText)}(?=$|,\\s*)`, "i");
  return pattern.test(prompt.trim());
}

export function togglePromptChip(prompt: string, chipText: string) {
  const trimmed = prompt.trim();
  const pattern = new RegExp(`(?:^|,\\s*)${escapeRegExp(chipText)}(?=$|,\\s*)`, "i");
  if (pattern.test(trimmed)) {
    return trimmed.replace(pattern, "").replace(/^,\s*/, "").trim();
  }
  return trimmed ? `${trimmed}, ${chipText}` : chipText;
}

export function buildFullPrompt(draft: StudioDraft): string {
  const engine = styleEngineById(draft.styleId);
  const referenceNote = draft.referenceImageUrl
    ? "match the uploaded reference image: preserve its character silhouette, costume details and dominant color harmony"
    : "";
  return [
    draft.prompt.trim(),
    `style: ${engine.name} — ${engine.styleLabel}`,
    engine.styleSuffix,
    referenceNote,
  ]
    .filter(Boolean)
    .join(", ");
}

export function parseStoredDraft(raw: string | null): StudioDraft | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StudioDraft>;
    if (!isStyleEngineId(parsed.styleId) || !isAspectRatioId(parsed.aspect) || typeof parsed.prompt !== "string") {
      return null;
    }
    return {
      styleId: parsed.styleId,
      aspect: parsed.aspect,
      prompt: parsed.prompt,
      referenceImageUrl: typeof parsed.referenceImageUrl === "string" ? parsed.referenceImageUrl : "",
      activeVariationId:
        typeof parsed.activeVariationId === "string" ? parsed.activeVariationId : `style-${parsed.styleId}`,
    };
  } catch {
    return null;
  }
}

export function parseStoredVariations(raw: string | null): Variation[] | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return null;
    const valid = parsed.filter((item): item is Variation => {
      if (!item || typeof item !== "object") return false;
      const candidate = item as Partial<Variation>;
      return (
        typeof candidate.id === "string" &&
        typeof candidate.imageUrl === "string" &&
        candidate.imageUrl.length > 0 &&
        typeof candidate.prompt === "string" &&
        isStyleEngineId(candidate.styleId) &&
        isAspectRatioId(candidate.aspect) &&
        (candidate.source === "generated" || candidate.source === "style")
      );
    });
    return valid.length ? valid : null;
  } catch {
    return null;
  }
}
