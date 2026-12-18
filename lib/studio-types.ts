export type StyleEngineId =
  | "citychild"
  | "chrome-saint"
  | "gunmetal-dream"
  | "stoneface"
  | "amber-cloak"
  | "paper-blade";

export type AspectRatioId = "4:5" | "1:1" | "9:16" | "16:9";

export type StyleEngine = {
  id: StyleEngineId;
  name: string;
  styleLabel: string;
  image: string;
  imageAlt: string;
  starterPrompt: string;
  styleSuffix: string;
};

export type AspectRatio = {
  id: AspectRatioId;
  label: string;
  width: number;
  height: number;
};

export type PromptChip = {
  label: string;
  text: string;
};

export type ReferenceSample = {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  styleId: StyleEngineId;
  prompt: string;
  source: "anilist" | "jikan" | "waifu" | "nekos" | "featured";
};

export type Variation = {
  id: string;
  imageUrl: string;
  prompt: string;
  styleId: StyleEngineId;
  aspect: AspectRatioId;
  createdAt: number;
  source: "style" | "generated";
};

export type StudioDraft = {
  styleId: StyleEngineId;
  aspect: AspectRatioId;
  prompt: string;
  referenceImageUrl: string;
  activeVariationId: string;
};

export type StudioIntent = {
  styleId?: StyleEngineId;
  prompt?: string;
  referenceImageUrl?: string;
  source?: "reference" | "remix" | "style";
};
