import { NextResponse } from "next/server";
import { builtInSamples, palettes, templateMeta } from "@/lib/studio-presets";
import type { SampleCategory, StudioProject, StudioSample, StudioTemplate } from "@/lib/studio-types";

export const revalidate = 3600;
const REVALIDATE_SECONDS = 3600;

const TIMEOUT_MS = 5000;

type AniListMedia = {
  id: number;
  title: { english?: string | null; romaji?: string | null };
  coverImage?: { extraLarge?: string | null; large?: string | null };
  description?: string | null;
  genres?: string[];
};

async function fetchAniList(): Promise<AniListMedia[]> {
  const response = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      query: `query {
        Page(page: 1, perPage: 4) {
          media(type: ANIME, sort: TRENDING_DESC, isAdult: false) {
            id
            title { english romaji }
            coverImage { extraLarge large }
            description(asHtml: false)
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
  const media = json.data?.Page?.media ?? [];
  if (!media.length) throw new Error("anilist empty");
  return media;
}

type JikanAnime = {
  mal_id: number;
  title?: string;
  title_english?: string | null;
  synopsis?: string | null;
  images?: { jpg?: { large_image_url?: string; image_url?: string } };
  genres?: Array<{ name?: string }>;
};

async function fetchJikan(): Promise<JikanAnime[]> {
  const response = await fetch("https://api.jikan.moe/v4/top/anime?limit=4&sfw=true", {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!response.ok) throw new Error(`jikan ${response.status}`);
  const json = (await response.json()) as { data?: JikanAnime[] };
  const data = json.data ?? [];
  if (!data.length) throw new Error("jikan empty");
  return data;
}

function cleanDescription(text: string | null | undefined) {
  if (!text) return "";
  return text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
}

function makeAnimeSample(
  id: string,
  title: string,
  imageUrl: string,
  description: string,
  genre: string,
  index: number,
): StudioSample {
  const palette = palettes[(index + 1) % palettes.length];
  const project: StudioProject = {
    id,
    template: "anime",
    title: title.slice(0, 34).toUpperCase(),
    subtitle: `${genre || "TRENDING SERIES"} / KEY VISUAL`,
    badge: "TRENDING NOW",
    imageUrl,
    referenceImageUrl: "",
    referenceMode: "style-hint",
    paletteId: palette.id,
    prompt: description || "cinematic anime key visual, dramatic light and scale",
    stats: { power: 70, speed: 65, strategy: 55, rarity: 72 },
    mangaLayout: "3-panel",
    speechBubbleText: "YOU HEARD THAT TOO?",
    captionText: "PANEL 01 — THE CITY HUMS BACK.",
    eventMeta: { date: "24 OCT 2026", time: "19:30", venue: "OSLO / SEADEK", serial: "PC-0426" },
    effects: { grain: 45, vignette: 40, speedLines: false, holoFoil: false, tilt3d: false },
    exportFormat: index % 2 === 0 ? "post" : "story",
  };
  return { ...project, category: "ANIME" };
}

async function fetchAnimeSamples(): Promise<{ samples: StudioSample[]; live: boolean }> {
  try {
    const media = await fetchAniList();
    return {
      live: true,
      samples: media.map((item, index) =>
        makeAnimeSample(
          `anilist-${item.id}`,
          item.title.english || item.title.romaji || "UNTITLED ANIME",
          item.coverImage?.extraLarge || item.coverImage?.large || "",
          cleanDescription(item.description),
          item.genres?.[0] ?? "ANIME",
          index,
        ),
      ),
    };
  } catch {
    try {
      const data = await fetchJikan();
      return {
        live: true,
        samples: data.map((item, index) =>
          makeAnimeSample(
            `jikan-${item.mal_id}`,
            item.title_english || item.title || "UNTITLED ANIME",
            item.images?.jpg?.large_image_url || item.images?.jpg?.image_url || "",
            cleanDescription(item.synopsis),
            item.genres?.[0]?.name ?? "ANIME",
            index,
          ),
        ),
      };
    } catch {
      return { live: false, samples: builtInSamples.filter((sample) => sample.category === "ANIME") };
    }
  }
}

const dicebearSeeds: Record<
  Exclude<SampleCategory, "ANIME">,
  { template: StudioTemplate; style: string; items: Array<{ title: string; subtitle: string; prompt: string }> }
> = {
  GAMING: {
    template: "gaming",
    style: "bottts",
    items: [
      {
        title: "CHROME RIVAL",
        subtitle: "CLASS / ARCFIGHTER",
        prompt: "chrome robot duelist card art, electric arena lighting, holo foil",
      },
      {
        title: "NIGHT CIRCUIT",
        subtitle: "CLASS / NETRUNNER",
        prompt: "neon cyber runner trading card, city grid backplate, glowing visor",
      },
    ],
  },
  "3D ART": {
    template: "3d-poster",
    style: "lorelei",
    items: [
      {
        title: "SOFT MACHINE",
        subtitle: "HARDWARE STUDY / STUDIO",
        prompt: "3D character bust with glossy studio rim light, blueprint backdrop",
      },
      {
        title: "MINT PROTOCOL",
        subtitle: "OBJECT STUDY / SERIES 02",
        prompt: "sculpted character head, mint and obsidian palette, render poster",
      },
    ],
  },
  MANGA: {
    template: "manga",
    style: "pixel-art",
    items: [
      {
        title: "PIXEL GHOST",
        subtitle: "CHAPTER 04 / NIGHT WATCH",
        prompt: "pixel hero in a rain-soaked alley, manga panels, speed lines",
      },
      {
        title: "SIGNAL / LOST",
        subtitle: "CHAPTER 02 / DEAD CHANNEL",
        prompt: "retro transmission tower, dramatic ink panels, screentone sky",
      },
    ],
  },
  EVENT: {
    template: "event-pass",
    style: "adventurer",
    items: [
      {
        title: "OPEN STUDIO / 26",
        subtitle: "POLITE CHAOS LIVE",
        prompt: "open studio night poster, warm paper texture, screen-print ink",
      },
      {
        title: "CHAOS NIGHT",
        subtitle: "LIVE / SEADEK OSLO",
        prompt: "chaotic live event poster, bold type, orange and ink print",
      },
    ],
  },
};

function makeDicebearSamples() {
  const samples: StudioSample[] = [];
  (Object.keys(dicebearSeeds) as Array<Exclude<SampleCategory, "ANIME">>).forEach((category, catIndex) => {
    const config = dicebearSeeds[category];
    config.items.forEach((item, itemIndex) => {
      const palette = palettes[(catIndex + itemIndex) % palettes.length];
      const seed = encodeURIComponent(`${item.title.toLowerCase().replace(/\s+/g, "-")}-${palette.id}`);
      const imageUrl = `https://api.dicebear.com/9.x/${config.style}/png?seed=${seed}&size=512&backgroundColor=${palette.bg.replace("#", "")}`;
      const template = config.template;
      const project: StudioProject = {
        id: `dicebear-${category.replace(/\s+/g, "-").toLowerCase()}-${itemIndex}`,
        template,
        title: item.title,
        subtitle: item.subtitle,
        badge: templateMeta[template].label.split(" ")[0],
        imageUrl,
        referenceImageUrl: "",
        referenceMode: "style-hint",
        paletteId: palette.id,
        prompt: item.prompt,
        stats: { power: 82 - itemIndex * 14, speed: 74 + itemIndex * 9, strategy: 66 + catIndex * 4, rarity: 78 },
        mangaLayout: itemIndex === 0 ? "3-panel" : "2-panel",
        speechBubbleText: "YOU HEARD THAT TOO?",
        captionText: "PANEL 02 — THE CITY HUMS BACK.",
        eventMeta: {
          date: itemIndex === 0 ? "24 OCT 2026" : "07 NOV 2026",
          time: itemIndex === 0 ? "19:30" : "21:00",
          venue: itemIndex === 0 ? "OSLO / SEADEK" : "BERLIN / KRAFTWERK",
          serial: `PC-0${426 + catIndex * 11 + itemIndex}`,
        },
        effects: {
          grain: 40,
          vignette: 32,
          speedLines: template === "manga",
          holoFoil: template === "gaming",
          tilt3d: template === "gaming",
        },
        exportFormat: templateMeta[template].defaultFormat,
      };
      samples.push({ ...project, category });
    });
  });
  return samples;
}

export async function GET() {
  try {
    const anime = await fetchAnimeSamples();
    const samples = [...anime.samples, ...makeDicebearSamples()];
    return NextResponse.json(
      {
        source: anime.live ? "live" : "mixed",
        samples,
      },
      {
        headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
      },
    );
  } catch {
    return NextResponse.json({ source: "fallback", samples: builtInSamples });
  }
}
