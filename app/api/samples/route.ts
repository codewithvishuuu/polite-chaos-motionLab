import { NextResponse } from "next/server";
import { featuredReferenceSamples, styleEngines } from "@/lib/studio-presets";
import type { ReferenceSample, StyleEngineId } from "@/lib/studio-types";

export const revalidate = 3600;

const REVALIDATE_SECONDS = 3600;
const TIMEOUT_MS = 5000;
const IMAGE_HEAD_TIMEOUT_MS = 4000;
const MIN_IMAGE_BYTES = 12000;
const MAX_SAMPLES = 12;
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

const characterIdeas = [
  "a sharp-eyed young swordswoman with a windswept dark coat and a glowing blade",
  "a quiet rogue in an oversized hooded jacket, city lights reflecting in their eyes",
  "a silver-haired strategist in a high-collar uniform, calm and dangerous",
  "a masked courier sprinting across rain-slick rooftops at midnight",
  "a lone pilot in a weathered flight suit, visor reflecting a burning sky",
  "a luminous shrine keeper with braided hair and floating paper charms",
  "a cybernetic street artist with chrome prosthetics and a painted grin",
  "a stoic armored knight with a cracked helm and a crimson scarf",
];

const styleIds: StyleEngineId[] = styleEngines.map((engine) => engine.id);

function pickStyle(index: number): StyleEngineId {
  return styleIds[index % styleIds.length];
}

function pickIdea(index: number): string {
  return characterIdeas[index % characterIdeas.length];
}

function uniqueId(prefix: string, sourceId: string | number, index: number) {
  const tail = String(sourceId)
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(-24);
  return `${prefix}-${tail || index}-${index}`;
}

function isSecureImageUrl(raw: string) {
  try {
    const url = new URL(raw);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

async function passesImageCheck(url: string, minBytes = MIN_IMAGE_BYTES) {
  if (!isSecureImageUrl(url)) return false;
  try {
    const response = await fetch(url, {
      method: "HEAD",
      headers: { Accept: "image/*,*/*;q=0.8", "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(IMAGE_HEAD_TIMEOUT_MS),
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!response.ok) return false;
    const contentType = response.headers.get("content-type") || "";
    if (contentType && !contentType.toLowerCase().startsWith("image/")) return false;
    const length = Number(response.headers.get("content-length") || "0");
    if (Number.isFinite(length) && length > 0 && length < minBytes) return false;
    return true;
  } catch {
    return false;
  }
}

async function validateCandidates(candidates: ReferenceSample[], limit: number) {
  if (!candidates.length) return [];
  const checked = await Promise.all(
    candidates.slice(0, limit + 4).map(async (candidate) => ({
      candidate,
      ok: await passesImageCheck(candidate.imageUrl, candidate.source === "featured" ? 0 : MIN_IMAGE_BYTES),
    })),
  );
  return checked.filter((item) => item.ok).map((item) => item.candidate).slice(0, limit);
}

type AniListMedia = {
  id: number;
  title: { english?: string | null; romaji?: string | null };
  coverImage?: { extraLarge?: string | null };
  genres?: string[];
};

async function fetchAniList(): Promise<ReferenceSample[]> {
  const response = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": USER_AGENT,
    },
    body: JSON.stringify({
      query: `query {
        Page(page: 1, perPage: 10) {
          media(type: ANIME, sort: TRENDING_DESC, isAdult: false) {
            id
            title { english romaji }
            coverImage { extraLarge }
            genres
          }
        }
      }`,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!response.ok) throw new Error(`anilist ${response.status}`);
  const json = (await response.json()) as { data?: { Page?: { media?: AniListMedia[] } } };
  const media = (json.data?.Page?.media ?? []).filter((item) => item.coverImage?.extraLarge);
  if (!media.length) throw new Error("anilist empty");
  return media.map((item, index) => {
    const title = (item.title.english || item.title.romaji || "Anime original").trim();
    const genre = item.genres?.[0] ?? "Anime";
    return {
      id: uniqueId("anilist", item.id, index),
      title: title.slice(0, 46),
      subtitle: `ANILIST / ${genre.toUpperCase()}`,
      imageUrl: item.coverImage?.extraLarge || "",
      styleId: pickStyle(index + 1),
      prompt: `${pickIdea(index)}, inspired by ${title} — ${genre.toLowerCase()} key visual`,
      source: "anilist" as const,
    };
  });
}

type JikanAnime = {
  mal_id: number;
  title?: string;
  title_english?: string | null;
  images?: { jpg?: { large_image_url?: string } };
  genres?: Array<{ name?: string }>;
};

async function fetchJikan(): Promise<ReferenceSample[]> {
  const response = await fetch("https://api.jikan.moe/v4/top/anime?limit=8&sfw=true", {
    headers: { Accept: "application/json", "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!response.ok) throw new Error(`jikan ${response.status}`);
  const json = (await response.json()) as { data?: JikanAnime[] };
  const data = (json.data ?? []).filter((item) => item.images?.jpg?.large_image_url);
  if (!data.length) throw new Error("jikan empty");
  return data.map((item, index) => {
    const title = (item.title_english || item.title || "Anime original").trim();
    const genre = item.genres?.[0]?.name ?? "Anime";
    return {
      id: uniqueId("jikan", item.mal_id, index),
      title: title.slice(0, 46),
      subtitle: `JIKAN / ${genre.toUpperCase()}`,
      imageUrl: item.images?.jpg?.large_image_url || "",
      styleId: pickStyle(index),
      prompt: `${pickIdea(index + 2)}, inspired by ${title} — ${genre.toLowerCase()} character study`,
      source: "jikan" as const,
    };
  });
}

type WaifuImage = {
  url?: string;
  width?: number;
  height?: number;
  tags?: Array<{ name?: string }>;
  artist?: { name?: string };
};

async function fetchWaifuIm(): Promise<ReferenceSample[]> {
  const response = await fetch("https://api.waifu.im/search?included_tags=waifu&is_nsfw=false&limit=6", {
    headers: { Accept: "application/json", "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!response.ok) throw new Error(`waifu.im ${response.status}`);
  const json = (await response.json()) as { images?: WaifuImage[] };
  const images = (json.images ?? []).filter(
    (item) => typeof item.url === "string" && (item.width ?? 0) >= 700 && (item.height ?? 0) >= 900,
  );
  return images.map((item, index) => {
    const tag = (item.tags?.[0]?.name || "character portrait").replace(/[_-]+/g, " ");
    const url = item.url || "";
    return {
      id: uniqueId("waifu", url.split("/").pop() || index, index),
      title: `${tag} / ${String(index + 1).padStart(2, "0")}`.slice(0, 46),
      subtitle: "WAIFU.IM / SFW ILLUSTRATION",
      imageUrl: url,
      styleId: pickStyle(index + 2),
      prompt: `${pickIdea(index + 3)}, ${tag.toLowerCase()} mood, expressive anime character portrait`,
      source: "waifu" as const,
    };
  });
}

type NekosResult = {
  url?: string;
  artist_name?: string;
};

async function fetchNekosBest(): Promise<ReferenceSample[]> {
  const response = await fetch("https://nekos.best/api/v2/neko?amount=4", {
    headers: { Accept: "application/json", "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!response.ok) throw new Error(`nekos.best ${response.status}`);
  const json = (await response.json()) as { results?: NekosResult[] };
  const results = (json.results ?? []).filter((item) => typeof item.url === "string");
  return results.map((item, index) => {
    const artist = item.artist_name ? `ART BY ${item.artist_name}` : "SFW ILLUSTRATION";
    const url = item.url || "";
    return {
      id: uniqueId("nekos", url.split("/").pop() || index, index),
      title: `NEKO STUDY / ${String(index + 1).padStart(2, "0")}`,
      subtitle: `NEKOS.BEST / ${artist}`.slice(0, 52),
      imageUrl: url,
      styleId: pickStyle(index + 4),
      prompt: `${pickIdea(index + 5)}, playful expressive anime character illustration`,
      source: "nekos" as const,
    };
  });
}

async function fetchAnimeReferences() {
  try {
    return await fetchAniList();
  } catch {
    try {
      return await fetchJikan();
    } catch {
      return [];
    }
  }
}

export async function GET() {
  const [animeCandidates, waifuCandidates, nekosCandidates] = await Promise.all([
    fetchAnimeReferences(),
    fetchWaifuIm().catch(() => []),
    fetchNekosBest().catch(() => []),
  ]);

  const [anime, waifu, nekos] = await Promise.all([
    validateCandidates(animeCandidates, 8),
    validateCandidates(waifuCandidates, 3),
    validateCandidates(nekosCandidates, 3),
  ]);

  const seen = new Set<string>();
  const samples = [...anime, ...waifu, ...nekos]
    .filter((sample) => {
      if (!sample.imageUrl || seen.has(sample.imageUrl)) return false;
      seen.add(sample.imageUrl);
      return true;
    })
    .slice(0, MAX_SAMPLES);

  const headers = { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" };

  if (samples.length) {
    return NextResponse.json({ source: "live", samples }, { headers });
  }

  return NextResponse.json({ source: "fallback", samples: featuredReferenceSamples }, { headers });
}
