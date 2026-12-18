import { formatDimensions, paletteById, templateMeta } from "@/lib/studio-presets";
import type { ExportFormat, Palette, StudioProject } from "@/lib/studio-types";

export type EditableKey =
  | "title"
  | "subtitle"
  | "badge"
  | "speechBubbleText"
  | "captionText"
  | "eventMeta.date"
  | "eventMeta.time"
  | "eventMeta.venue"
  | "eventMeta.serial";

export type HitRegion = { key: EditableKey; x: number; y: number; w: number; h: number };

type Ctx = CanvasRenderingContext2D;
type Box = { x: number; y: number; w: number; h: number };

type RenderCtx = {
  ctx: Ctx;
  project: StudioProject;
  p: Palette;
  w: number;
  h: number;
  img: HTMLImageElement | null;
  display: string;
  mono: string;
  sans: string;
  regions: HitRegion[];
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function cssFamily(varName: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return value ? `${value}, ${fallback}` : fallback;
}

function hexA(hex: string, alpha: number) {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function hashString(text: string) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number) {
  let a = seed || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRectPath(ctx: Ctx, box: Box, radius: number) {
  const r = Math.max(0, Math.min(radius, box.w / 2, box.h / 2));
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, r);
}

function setFont(ctx: Ctx, weight: number, size: number, family: string, spacing = 0) {
  ctx.font = `${weight} ${Math.max(1, size)}px ${family}`;
  (ctx as Ctx & { letterSpacing?: string }).letterSpacing = `${spacing}px`;
}

function wrapLines(ctx: Ctx, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let current = "";
  for (let i = 0; i < words.length; i += 1) {
    const candidate = current ? `${current} ${words[i]}` : words[i];
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        // Last line takes the rest, trimmed to fit with ellipsis.
        let rest = words.slice(i).join(" ");
        while (rest.length > 1 && ctx.measureText(`${rest}…`).width > maxWidth) {
          rest = rest.slice(0, -1).trimEnd();
        }
        lines.push(rest === words.slice(i).join(" ") ? rest : `${rest}…`);
        return lines;
      }
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function fitTitle(
  ctx: Ctx,
  text: string,
  maxWidth: number,
  maxLines: number,
  maxSize: number,
  minSize: number,
  family: string,
) {
  let size = maxSize;
  let lines: string[] = [];
  const clean = text.trim() || " ";
  while (size > minSize) {
    setFont(ctx, 900, size, family, -size * 0.01);
    lines = wrapLines(ctx, clean, maxWidth, maxLines);
    const fits =
      lines.length > 0 &&
      lines.length <= maxLines &&
      lines.every((line) => ctx.measureText(line).width <= maxWidth);
    const lastComplete = lines[lines.length - 1]?.endsWith("…") ? false : true;
    if (fits && lastComplete) break;
    size *= 0.94;
  }
  setFont(ctx, 900, size, family, -size * 0.01);
  lines = wrapLines(ctx, clean, maxWidth, maxLines);
  return { size, lines };
}

function drawTitle(
  rc: RenderCtx,
  text: string,
  x: number,
  yTop: number,
  maxWidth: number,
  maxSize: number,
  maxLines: number,
  color: string,
  key: EditableKey = "title",
) {
  const { size, lines } = fitTitle(rc.ctx, text.toUpperCase(), maxWidth, maxLines, maxSize, maxSize * 0.42, rc.display);
  const leading = size * 0.86;
  rc.ctx.fillStyle = color;
  rc.ctx.textBaseline = "top";
  rc.ctx.textAlign = "left";
  let widest = 0;
  lines.forEach((line, index) => {
    rc.ctx.fillText(line, x, yTop + index * leading);
    widest = Math.max(widest, rc.ctx.measureText(line).width);
  });
  const height = Math.max(leading, lines.length * leading);
  rc.regions.push({ key, x, y: yTop, w: Math.min(maxWidth, widest), h: height });
  return yTop + height;
}

function drawSingleLine(
  rc: RenderCtx,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  size: number,
  color: string,
  family: "mono" | "sans" | "display",
  weight: number,
  key?: EditableKey,
  uppercase = true,
  spacing = 0,
  align: CanvasTextAlign = "left",
) {
  const { ctx } = rc;
  const value = uppercase ? text.toUpperCase() : text;
  let current = size;
  const fam = family === "mono" ? rc.mono : family === "sans" ? rc.sans : rc.display;
  setFont(ctx, weight, current, fam, spacing);
  while (current > size * 0.55 && ctx.measureText(value).width > maxWidth) {
    current *= 0.94;
    setFont(ctx, weight, current, fam, spacing);
  }
  ctx.fillStyle = color;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
  if (key) {
    const width = Math.min(maxWidth, ctx.measureText(value).width);
    const left = align === "center" ? x - width / 2 : align === "right" ? x - width : x;
    rc.regions.push({ key, x: left, y: y - current, w: width, h: current * 1.25 });
  }
  ctx.textAlign = "left";
}

function drawBadge(
  rc: RenderCtx,
  x: number,
  y: number,
  size: number,
  bg: string,
  fg: string,
  border?: string,
) {
  const { ctx, project } = rc;
  const label = (project.badge || "BADGE").toUpperCase();
  setFont(ctx, 700, size, rc.mono, size * 0.12);
  const textWidth = ctx.measureText(label).width;
  const padX = size * 0.8;
  const padY = size * 0.52;
  const box = {
    x,
    y,
    w: Math.min(rc.w - x * 2, textWidth + padX * 2),
    h: size + padY * 2,
  };
  ctx.save();
  roundRectPath(ctx, box, box.h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = Math.max(1, size * 0.08);
    ctx.stroke();
  }
  ctx.fillStyle = fg;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(label, x + padX, y + box.h / 2 + size * 0.04);
  ctx.restore();
  rc.regions.push({ key: "badge", ...box });
  return box;
}

function pushBoxRegion(rc: RenderCtx, key: EditableKey, box: Box) {
  rc.regions.push({ key, ...box });
}

/* ------------------------------------------------------------------ */
/* Artwork                                                             */
/* ------------------------------------------------------------------ */

function drawCover(ctx: Ctx, img: HTMLImageElement, box: Box, zoom = 1, offsetX = 0, offsetY = 0) {
  const scale = Math.max(box.w / img.width, box.h / img.height) * zoom;
  const dw = img.width * scale;
  const dh = img.height * scale;
  const dx = box.x + (box.w - dw) / 2 + offsetX * box.w;
  const dy = box.y + (box.h - dh) / 2 + offsetY * box.h;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function drawHalftone(
  ctx: Ctx,
  box: Box,
  color: string,
  spacing: number,
  maxRadius: number,
  alpha: number,
  angle = 0,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  const rng = mulberry32(7);
  for (let y = box.y; y < box.y + box.h + spacing; y += spacing) {
    for (let x = box.x; x < box.x + box.w + spacing; x += spacing) {
      const jitter = rng() * spacing * 0.25;
      const radius = maxRadius * (0.45 + rng() * 0.55);
      ctx.beginPath();
      ctx.arc(x + jitter + Math.sin((y - box.y) / spacing + angle) * spacing * 0.15, y + jitter * 0.4, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSpeedLines(ctx: Ctx, cx: number, cy: number, radius: number, color: string, alpha: number, count: number, seed: number) {
  const rng = mulberry32(seed);
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + rng() * 0.08;
    const inner = radius * (0.22 + rng() * 0.32);
    const outer = radius * 1.4;
    const spread = 0.008 + rng() * 0.022;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle - spread) * outer, cy + Math.sin(angle - spread) * outer);
    ctx.lineTo(cx + Math.cos(angle + spread) * outer, cy + Math.sin(angle + spread) * outer);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawHolo(ctx: Ctx, box: Box) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  const gradient = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
  gradient.addColorStop(0, "rgba(255, 120, 180, 0.24)");
  gradient.addColorStop(0.25, "rgba(255, 226, 120, 0.20)");
  gradient.addColorStop(0.5, "rgba(120, 255, 214, 0.22)");
  gradient.addColorStop(0.75, "rgba(132, 166, 255, 0.22)");
  gradient.addColorStop(1, "rgba(210, 140, 255, 0.22)");
  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = gradient;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.globalCompositeOperation = "source-over";
  const sweep = box.w * 0.16;
  ctx.fillStyle = "rgba(255,255,255,0.13)";
  for (let i = 0; i < 3; i += 1) {
    const sx = box.x + box.w * (0.18 + i * 0.3);
    ctx.beginPath();
    ctx.moveTo(sx, box.y);
    ctx.lineTo(sx + sweep, box.y);
    ctx.lineTo(sx + sweep * 0.2, box.y + box.h);
    ctx.lineTo(sx - sweep * 0.8, box.y + box.h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawProcedural(ctx: Ctx, box: Box, project: StudioProject, p: Palette, manga: boolean) {
  const rng = mulberry32(hashString(`${project.title}${project.id}${project.template}${project.paletteId}`));
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();

  if (manga) {
    ctx.fillStyle = "#F2EEE3";
    ctx.fillRect(box.x, box.y, box.w, box.h);
    // Giant ink sun.
    ctx.fillStyle = "#141211";
    ctx.beginPath();
    ctx.arc(box.x + box.w * (0.62 + rng() * 0.12), box.y + box.h * 0.42, Math.min(box.w, box.h) * 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Screentone sky patch.
    ctx.fillStyle = "#141211";
    ctx.globalAlpha = 0.22;
    for (let y = 0; y < box.h; y += 12) {
      ctx.fillRect(box.x, box.y + y, box.w, 2.2);
    }
    ctx.globalAlpha = 1;
    // Diagonal slash.
    ctx.fillStyle = "#F2EEE3";
    ctx.beginPath();
    ctx.moveTo(box.x + box.w * 0.1, box.y + box.h * 0.88);
    ctx.lineTo(box.x + box.w * 0.52, box.y);
    ctx.lineTo(box.x + box.w * 0.58, box.y);
    ctx.lineTo(box.x + box.w * 0.22, box.y + box.h);
    ctx.closePath();
    ctx.fill();
    // Silhouette figure.
    const fx = box.x + box.w * (0.3 + rng() * 0.14);
    const fy = box.y + box.h * 0.7;
    const fh = Math.min(box.w, box.h) * 0.42;
    ctx.fillStyle = "#141211";
    ctx.beginPath();
    ctx.arc(fx, fy - fh * 0.42, fh * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx - fh * 0.2, fy - fh * 0.22);
    ctx.lineTo(fx + fh * 0.2, fy - fh * 0.22);
    ctx.lineTo(fx + fh * 0.3, fy + fh * 0.55);
    ctx.lineTo(fx - fh * 0.3, fy + fh * 0.55);
    ctx.closePath();
    ctx.fill();
    // Speed bursts.
    drawSpeedLines(ctx, box.x + box.w * 0.5, box.y + box.h * 0.5, Math.max(box.w, box.h) * 0.6, "#141211", 0.16, 34, hashString(project.title));
    ctx.restore();
    return;
  }

  const base = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
  base.addColorStop(0, p.ink);
  base.addColorStop(0.55, p.accentAlt);
  base.addColorStop(1, p.accent);
  ctx.fillStyle = base;
  ctx.fillRect(box.x, box.y, box.w, box.h);

  // Soft glow orb.
  const glow = ctx.createRadialGradient(
    box.x + box.w * (0.68 + rng() * 0.1),
    box.y + box.h * 0.3,
    0,
    box.x + box.w * 0.68,
    box.y + box.h * 0.3,
    Math.max(box.w, box.h) * 0.62,
  );
  glow.addColorStop(0, hexA(p.bg, 0.9));
  glow.addColorStop(0.35, hexA(p.accent, 0.55));
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(box.x, box.y, box.w, box.h);

  // Big geometric sun / emblem.
  ctx.fillStyle = hexA(p.bg, 0.85);
  ctx.beginPath();
  ctx.arc(box.x + box.w * 0.64, box.y + box.h * 0.36, Math.min(box.w, box.h) * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = hexA(p.ink, 0.55);
  ctx.lineWidth = Math.max(2, box.w * 0.006);
  ctx.beginPath();
  ctx.arc(box.x + box.w * 0.64, box.y + box.h * 0.36, Math.min(box.w, box.h) * 0.3, 0, Math.PI * 2);
  ctx.stroke();

  // Diagonal beams.
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = p.bg;
  for (let i = 0; i < 4; i += 1) {
    const x = box.x + box.w * (0.05 + i * 0.22 + rng() * 0.05);
    ctx.beginPath();
    ctx.moveTo(x, box.y + box.h);
    ctx.lineTo(x + box.w * 0.16, box.y);
    ctx.lineTo(x + box.w * 0.24, box.y);
    ctx.lineTo(x + box.w * 0.08, box.y + box.h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Horizon + figure silhouette.
  ctx.fillStyle = hexA(p.ink, 0.88);
  ctx.beginPath();
  ctx.moveTo(box.x, box.y + box.h * 0.84);
  ctx.lineTo(box.x + box.w * 0.34, box.y + box.h * 0.76);
  ctx.lineTo(box.x + box.w * 0.62, box.y + box.h * 0.82);
  ctx.lineTo(box.x + box.w, box.y + box.h * 0.72);
  ctx.lineTo(box.x + box.w, box.y + box.h);
  ctx.lineTo(box.x, box.y + box.h);
  ctx.closePath();
  ctx.fill();

  const fx = box.x + box.w * (0.3 + rng() * 0.12);
  const fy = box.y + box.h * 0.82;
  const fh = Math.min(box.w, box.h) * 0.36;
  ctx.fillStyle = p.ink;
  ctx.beginPath();
  ctx.arc(fx, fy - fh * 0.72, fh * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(fx - fh * 0.14, fy - fh * 0.58);
  ctx.lineTo(fx + fh * 0.14, fy - fh * 0.58);
  ctx.lineTo(fx + fh * 0.22, fy);
  ctx.lineTo(fx - fh * 0.22, fy);
  ctx.closePath();
  ctx.fill();

  // Halftone corner.
  drawHalftone(
    ctx,
    { x: box.x + box.w * 0.7, y: box.y + box.h * 0.68, w: box.w * 0.3, h: box.h * 0.32 },
    p.ink,
    Math.max(7, box.w * 0.012),
    Math.max(1.4, box.w * 0.003),
    0.4,
  );
  ctx.restore();
}

function paintArt(
  rc: RenderCtx,
  box: Box,
  opts: { radius?: number; manga?: boolean; zoom?: number; offsetX?: number; offsetY?: number } = {},
) {
  const { ctx, project, p, img } = rc;
  const radius = opts.radius ?? 0;
  ctx.save();
  roundRectPath(ctx, box, radius);
  ctx.clip();
  if (img && img.complete && img.naturalWidth > 0) {
    if (opts.manga) ctx.filter = "grayscale(1) contrast(1.28) brightness(1.04)";
    drawCover(ctx, img, box, opts.zoom ?? 1, opts.offsetX ?? 0, opts.offsetY ?? 0);
    ctx.filter = "none";
    const tint = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
    tint.addColorStop(0, hexA(p.accent, 0.12));
    tint.addColorStop(1, hexA(p.ink, 0.3));
    ctx.fillStyle = tint;
    ctx.fillRect(box.x, box.y, box.w, box.h);
  } else {
    drawProcedural(ctx, box, project, p, Boolean(opts.manga));
  }
  if (project.effects.speedLines && !opts.manga) {
    drawSpeedLines(ctx, box.x + box.w / 2, box.y + box.h / 2, Math.max(box.w, box.h) * 0.55, hexA(p.bg, 0.75), 0.4, 40, hashString(project.title + box.x));
  }
  if (project.effects.holoFoil) drawHolo(ctx, box);
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Shared furniture                                                    */
/* ------------------------------------------------------------------ */

function drawBackdrop(rc: RenderCtx) {
  const { ctx, w, h, p, project } = rc;
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, w, h);
  const rng = mulberry32(hashString(`${project.title}${project.paletteId}`));
  // Subtle oversized accent disc for editorial texture.
  ctx.fillStyle = hexA(p.accent, 0.1);
  ctx.beginPath();
  ctx.arc(w * (0.86 + rng() * 0.08), h * 0.1, w * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = hexA(p.ink, 0.08);
  ctx.lineWidth = Math.max(1, w * 0.0015);
  ctx.beginPath();
  ctx.moveTo(0, h * 0.5);
  ctx.lineTo(w, h * 0.5);
  ctx.stroke();
}

function drawFooter(rc: RenderCtx, opts: { color?: string; right?: string } = {}) {
  const { ctx, w, h, p, project } = rc;
  const m = w * 0.06;
  const y = h - w * 0.045;
  const meta = templateMeta[project.template];
  const color = opts.color ?? p.muted;
  ctx.save();
  ctx.strokeStyle = hexA(opts.color ?? p.ink, 0.18);
  ctx.lineWidth = Math.max(1, w * 0.0015);
  ctx.beginPath();
  ctx.moveTo(m, y - w * 0.03);
  ctx.lineTo(w - m, y - w * 0.03);
  ctx.stroke();
  setFont(ctx, 500, Math.max(9, w * 0.0165), rc.mono, w * 0.0018);
  ctx.fillStyle = color;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillText(`POLITE CHAOS / ${meta.code}`, m, y);
  ctx.textAlign = "right";
  ctx.fillText(opts.right ?? "CREATIVE STUDIO / 2026", w - m, y);
  ctx.fillStyle = p.accent;
  ctx.fillRect(m, y + w * 0.012, w * 0.035, w * 0.007);
  ctx.restore();
}

function finishEffects(rc: RenderCtx) {
  const { ctx, w, h, project } = rc;
  const { grain, vignette } = project.effects;
  if (vignette > 0) {
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.28, w / 2, h / 2, Math.max(w, h) * 0.72);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, `rgba(0,0,0,${(vignette / 100) * 0.62})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  if (grain > 0) {
    const pattern = getNoisePattern(ctx);
    if (pattern) {
      ctx.save();
      ctx.globalAlpha = (grain / 100) * 0.32;
      ctx.globalCompositeOperation = "overlay";
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
}

let noiseCanvas: HTMLCanvasElement | null = null;
let cachedPatternCtx: Ctx | null = null;
let cachedPattern: CanvasPattern | null = null;

function getNoisePattern(ctx: Ctx) {
  if (typeof document === "undefined") return null;
  if (!noiseCanvas) {
    noiseCanvas = document.createElement("canvas");
    noiseCanvas.width = 160;
    noiseCanvas.height = 160;
    const nctx = noiseCanvas.getContext("2d");
    if (!nctx) return null;
    const image = nctx.createImageData(160, 160);
    const rng = mulberry32(99);
    for (let i = 0; i < image.data.length; i += 4) {
      const v = Math.floor(rng() * 255);
      image.data[i] = v;
      image.data[i + 1] = v;
      image.data[i + 2] = v;
      image.data[i + 3] = Math.floor(rng() * 90);
    }
    nctx.putImageData(image, 0, 0);
  }
  if (cachedPatternCtx !== ctx || !cachedPattern) {
    cachedPatternCtx = ctx;
    cachedPattern = ctx.createPattern(noiseCanvas, "repeat");
  }
  return cachedPattern;
}

function drawBarcode(ctx: Ctx, x: number, y: number, w: number, h: number, seedText: string, color: string, bg: string) {
  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  const rng = mulberry32(hashString(seedText || "pc"));
  let cursor = x + w * 0.06;
  const end = x + w * 0.94;
  while (cursor < end) {
    const barW = Math.max(1.2, w * (0.012 + rng() * 0.03));
    if (rng() > 0.35) ctx.fillRect(cursor, y + h * 0.08, barW, h * 0.84);
    cursor += barW + Math.max(1.2, w * (0.012 + rng() * 0.02));
  }
  ctx.restore();
}

function drawQr(ctx: Ctx, x: number, y: number, size: number, seedText: string, color: string, bg: string) {
  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, size, size);
  const cells = 9;
  const cell = (size * 0.86) / cells;
  const originX = x + size * 0.07;
  const originY = y + size * 0.07;
  const rng = mulberry32(hashString(seedText + "qr"));
  ctx.fillStyle = color;
  for (let row = 0; row < cells; row += 1) {
    for (let col = 0; col < cells; col += 1) {
      const finder = (row < 3 && col < 3) || (row < 3 && col > cells - 4) || (row > cells - 4 && col < 3);
      const on = finder ? (row === 1 && col === 1) || (row + col) % 2 === 0 : rng() > 0.46;
      if (on) ctx.fillRect(originX + col * cell, originY + row * cell, cell * 0.92, cell * 0.92);
    }
  }
  ctx.restore();
}

function drawStars(ctx: Ctx, xRight: number, y: number, rarity: number, color: string, size: number) {
  const filled = Math.max(1, Math.round(rarity / 20));
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i += 1) {
    const cx = xRight - (4 - i) * size * 1.25;
    ctx.globalAlpha = i < filled ? 1 : 0.25;
    ctx.beginPath();
    const outer = size * 0.52;
    const inner = size * 0.24;
    for (let p = 0; p < 10; p += 1) {
      const radius = p % 2 === 0 ? outer : inner;
      const angle = -Math.PI / 2 + (p * Math.PI) / 5;
      const px = cx + Math.cos(angle) * radius;
      const py = y + Math.sin(angle) * radius;
      if (p === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Portrait layouts                                                    */
/* ------------------------------------------------------------------ */

function drawAnime(rc: RenderCtx) {
  const { ctx, w, h, p, project } = rc;
  const tall = h / w > 1.55;
  const m = w * 0.06;
  const s = w / 1080;
  drawBackdrop(rc);
  const meta = templateMeta[project.template];

  // Editorial side labels.
  setFont(ctx, 500, 17 * s, rc.mono, 3 * s);
  ctx.fillStyle = p.muted;
  ctx.textAlign = "right";
  ctx.textBaseline = "top";
  ctx.fillText("( KEY VISUAL )", w - m, h * 0.028);
  ctx.textAlign = "left";
  ctx.fillText(project.id === "draft" ? "PC / DRAFT" : "PC / EDITION", m, h * 0.028);

  const art: Box = { x: m, y: h * 0.075, w: w - m * 2, h: tall ? h * 0.585 : h * 0.53 };
  // Offset frame for print feel.
  ctx.strokeStyle = hexA(p.accent, 0.85);
  ctx.lineWidth = 2.5 * s;
  roundRectPath(ctx, { x: art.x + 18 * s, y: art.y + 18 * s, w: art.w, h: art.h }, 26 * s);
  ctx.stroke();
  paintArt(rc, art, { radius: 26 * s });
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 3 * s;
  roundRectPath(ctx, art, 26 * s);
  ctx.stroke();

  drawBadge(rc, art.x + 26 * s, art.y + 26 * s, 21 * s, p.accent, p.accentInk);

  // Vertical accent index on art.
  ctx.save();
  ctx.translate(art.x + art.w - 30 * s, art.y + art.h - 30 * s);
  ctx.rotate(-Math.PI / 2);
  setFont(ctx, 700, 18 * s, rc.mono, 4 * s);
  ctx.fillStyle = hexA(p.bg, 0.85);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("POLITE CHAOS PICTURES", 0, 0);
  ctx.restore();

  const titleTop = art.y + art.h + 34 * s;
  const bottom = drawTitle(rc, project.title, m, titleTop, w - m * 2, 148 * s, 2, p.ink);
  drawSingleLine(rc, project.subtitle, m, bottom + 34 * s, w - m * 2, 25 * s, p.muted, "mono", 500, "subtitle", true, 3 * s);
  drawFooter(rc, { right: `${meta.code} / ${tall ? "9:16" : "4:5"}` });
  finishEffects(rc);
}

function drawGaming(rc: RenderCtx) {
  const { ctx, w, h, p, project } = rc;
  const s = w / 1080;
  const m = w * 0.055;
  drawBackdrop(rc);

  // Card frame.
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 4 * s;
  roundRectPath(ctx, { x: m * 0.55, y: m * 0.55, w: w - m * 1.1, h: h - m * 1.1 }, 34 * s);
  ctx.stroke();
  ctx.strokeStyle = hexA(p.accent, 0.7);
  ctx.lineWidth = 1.5 * s;
  roundRectPath(ctx, { x: m * 0.9, y: m * 0.9, w: w - m * 1.8, h: h - m * 1.8 }, 28 * s);
  ctx.stroke();

  const art: Box = { x: m, y: m + 6 * s, w: w - m * 2, h: h * 0.45 };
  paintArt(rc, art, { radius: 22 * s });
  ctx.strokeStyle = hexA(p.ink, 0.35);
  ctx.lineWidth = 2 * s;
  roundRectPath(ctx, art, 22 * s);
  ctx.stroke();

  drawBadge(rc, art.x + 22 * s, art.y + 22 * s, 21 * s, p.accent, p.accentInk);
  drawStars(ctx, art.x + art.w - 26 * s, art.y + 52 * s, project.stats.rarity, p.accentAlt, 30 * s);

  // Bottom-anchored content block.
  const footerTop = h - 112 * s;
  const rowH = 58 * s;
  const barsTop = footerTop - 4 * rowH - 16 * s;
  const titleBottom = drawTitle(rc, project.title, m + 4 * s, barsTop - 188 * s, w - m * 2 - 8 * s, 128 * s, 1, p.ink);
  drawSingleLine(
    rc,
    project.subtitle,
    m + 6 * s,
    titleBottom + 38 * s,
    w - m * 2,
    24 * s,
    p.accent,
    "mono",
    700,
    "subtitle",
    true,
    2.6 * s,
  );

  const stats: Array<{ label: string; value: number }> = [
    { label: "POWER", value: project.stats.power },
    { label: "SPEED", value: project.stats.speed },
    { label: "STRATEGY", value: project.stats.strategy },
    { label: "RARITY", value: project.stats.rarity },
  ];
  stats.forEach((stat, index) => {
    const y = barsTop + index * rowH;
    setFont(ctx, 700, 19 * s, rc.mono, 2.4 * s);
    ctx.fillStyle = p.ink;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(stat.label, m + 6 * s, y);
    ctx.textAlign = "right";
    ctx.fillStyle = p.muted;
    ctx.fillText(String(stat.value).padStart(2, "0"), w - m - 4 * s, y);
    const track: Box = { x: m + 6 * s, y: y + 12 * s, w: w - m * 2 - 10 * s, h: 10 * s };
    roundRectPath(ctx, track, 5 * s);
    ctx.fillStyle = hexA(p.ink, 0.14);
    ctx.fill();
    const fill: Box = { ...track, w: Math.max(10 * s, track.w * Math.max(0.04, Math.min(1, stat.value / 100))) };
    roundRectPath(ctx, fill, 5 * s);
    ctx.fillStyle = index === 3 ? p.accentAlt : p.accent;
    ctx.fill();
  });
  ctx.textAlign = "left";

  drawFooter(rc, { right: `CARD / ${project.badge.toUpperCase().slice(0, 14)}` });
  finishEffects(rc);
}

function draw3dPoster(rc: RenderCtx) {
  const { ctx, w, h, p, project } = rc;
  const s = w / 1080;
  const m = w * 0.06;
  const tall = h / w > 1.55;
  drawBackdrop(rc);

  // Rim lights.
  const rimA = ctx.createLinearGradient(0, 0, w * 0.6, h * 0.5);
  rimA.addColorStop(0, hexA(p.accent, 0.38));
  rimA.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rimA;
  ctx.fillRect(0, 0, w, h * 0.7);
  const rimB = ctx.createLinearGradient(w, h, w * 0.45, h * 0.6);
  rimB.addColorStop(0, hexA(p.accentAlt, 0.34));
  rimB.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rimB;
  ctx.fillRect(0, h * 0.35, w, h * 0.65);

  // Blueprint grid + marks.
  ctx.save();
  ctx.strokeStyle = hexA(p.ink, 0.08);
  ctx.lineWidth = 1;
  const step = 54 * s;
  for (let x = m; x < w - m; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, m);
    ctx.lineTo(x, h - m);
    ctx.stroke();
  }
  for (let y = m; y < h - m; y += step) {
    ctx.beginPath();
    ctx.moveTo(m, y);
    ctx.lineTo(w - m, y);
    ctx.stroke();
  }
  ctx.strokeStyle = hexA(p.accent, 0.75);
  ctx.lineWidth = 2 * s;
  // Corner brackets.
  const corner = 42 * s;
  const corners: Array<[number, number, number, number]> = [
    [m, m, 1, 1],
    [w - m, m, -1, 1],
    [m, h - m, 1, -1],
    [w - m, h - m, -1, -1],
  ];
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx + dx * corner, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * corner);
    ctx.stroke();
  });
  // Crosshairs.
  ctx.strokeStyle = hexA(p.ink, 0.35);
  ctx.lineWidth = 1.4 * s;
  [[w * 0.5, m + 26 * s], [m + 26 * s, h * 0.5], [w - m - 26 * s, h * 0.62]].forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.moveTo(cx - 10 * s, cy);
    ctx.lineTo(cx + 10 * s, cy);
    ctx.moveTo(cx, cy - 10 * s);
    ctx.lineTo(cx, cy + 10 * s);
    ctx.stroke();
  });
  ctx.restore();

  // Technical micro-labels.
  setFont(ctx, 500, 16 * s, rc.mono, 3 * s);
  ctx.fillStyle = p.muted;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.fillText("FIG. 01 / RIM-LIGHT STUDY", m + 12 * s, m - 4 * s);
  ctx.textAlign = "right";
  ctx.fillText("SCALE 1:4 / POLITE CHAOS", w - m - 12 * s, m - 4 * s);
  ctx.textAlign = "left";

  const art: Box = { x: m + 34 * s, y: h * 0.095, w: w - (m + 34 * s) * 2, h: tall ? h * 0.53 : h * 0.455 };
  ctx.save();
  ctx.shadowColor = hexA(p.accentAlt, 0.8);
  ctx.shadowBlur = 34 * s;
  ctx.strokeStyle = p.accentAlt;
  ctx.lineWidth = 3 * s;
  roundRectPath(ctx, art, 30 * s);
  ctx.stroke();
  ctx.restore();
  paintArt(rc, art, { radius: 30 * s });
  ctx.strokeStyle = hexA(p.ink, 0.6);
  ctx.lineWidth = 2.5 * s;
  roundRectPath(ctx, art, 30 * s);
  ctx.stroke();

  drawBadge(rc, art.x + 22 * s, art.y + 22 * s, 20 * s, p.accent, p.accentInk);

  const titleTop = art.y + art.h + 36 * s;
  const bottom = drawTitle(rc, project.title, m, titleTop, w - m * 2, 146 * s, 2, p.ink);
  drawSingleLine(rc, project.subtitle, m, bottom + 38 * s, w - m * 2, 24 * s, p.accent, "mono", 600, "subtitle", true, 3 * s);

  // Spec tags.
  const tags = ["RIM LIGHT 04", paletteById(project.paletteId).name.toUpperCase(), "OCTANE / 8K"];
  let tagX = m;
  const tagY = h - 112 * s;
  tags.forEach((tag) => {
    setFont(ctx, 600, 16 * s, rc.mono, 2 * s);
    const tw = ctx.measureText(tag).width + 28 * s;
    if (tagX + tw > w - m) return;
    roundRectPath(ctx, { x: tagX, y: tagY, w: tw, h: 36 * s }, 18 * s);
    ctx.strokeStyle = hexA(p.ink, 0.3);
    ctx.lineWidth = 1.5 * s;
    ctx.stroke();
    ctx.fillStyle = p.ink;
    ctx.textBaseline = "middle";
    ctx.fillText(tag, tagX + 14 * s, tagY + 19 * s);
    tagX += tw + 12 * s;
  });
  drawFooter(rc, { right: "3D / HARDWARE POSTER" });
  finishEffects(rc);
}

function drawManga(rc: RenderCtx) {
  const { ctx, w, h, p, project } = rc;
  const s = w / 1080;
  const m = w * 0.045;
  const tall = h / w > 1.55;
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, w, h);
  // Paper tone.
  ctx.fillStyle = hexA(p.accent, 0.12);
  ctx.fillRect(0, 0, w, h);

  const ink = "#141211";
  const paper = "#F2EEE3";
  const panelAreaTop = h * 0.06;
  const panelAreaBottom = tall ? h * 0.72 : h * 0.69;
  const panelAreaH = panelAreaBottom - panelAreaTop;
  const gap = 18 * s;
  const innerX = m + 16 * s;
  const innerW = w - (m + 16 * s) * 2;

  ctx.strokeStyle = ink;
  ctx.lineWidth = 6 * s;
  ctx.strokeRect(m, h * 0.03, w - m * 2, h * 0.94);

  const panels: Box[] = [];
  if (project.mangaLayout === "2-panel") {
    const bigH = panelAreaH * 0.56;
    panels.push({ x: innerX, y: panelAreaTop, w: innerW, h: bigH });
    panels.push({ x: innerX, y: panelAreaTop + bigH + gap, w: innerW, h: panelAreaH - bigH - gap });
  } else {
    const bigH = panelAreaH * 0.55;
    const lowerH = panelAreaH - bigH - gap;
    const halfW = (innerW - gap) / 2;
    panels.push({ x: innerX, y: panelAreaTop, w: innerW, h: bigH });
    panels.push({ x: innerX, y: panelAreaTop + bigH + gap, w: halfW, h: lowerH });
    panels.push({ x: innerX + halfW + gap, y: panelAreaTop + bigH + gap, w: halfW, h: lowerH });
  }

  const crops = [
    { zoom: 1.18, offsetX: 0.04, offsetY: -0.04 },
    { zoom: 1.34, offsetX: -0.08, offsetY: 0.06 },
    { zoom: 1.42, offsetX: 0.09, offsetY: 0.05 },
  ];
  panels.forEach((panel, index) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(panel.x, panel.y, panel.w, panel.h);
    ctx.clip();
    ctx.fillStyle = paper;
    ctx.fillRect(panel.x, panel.y, panel.w, panel.h);
    paintArt(rc, panel, { manga: true, ...crops[index % crops.length] });
    if (index === 0 && project.effects.speedLines) {
      drawSpeedLines(ctx, panel.x + panel.w * 0.5, panel.y + panel.h * 0.48, Math.max(panel.w, panel.h) * 0.6, ink, 0.42, 46, hashString(project.title + index));
    }
    // Screentone corner patch.
    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.14;
    for (let y = panel.y; y < panel.y + panel.h; y += 10 * s) {
      ctx.fillRect(panel.x, y, panel.w, 1.6 * s);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5 * s;
    ctx.strokeRect(panel.x, panel.y, panel.w, panel.h);
  });

  // Speech bubble over the big panel.
  const bubbleText = project.speechBubbleText.trim() || "…";
  const bubbleBox: Box = {
    x: panels[0].x + panels[0].w * 0.09,
    y: panels[0].y + panels[0].h * 0.09,
    w: Math.min(panels[0].w * 0.44, 430 * s),
    h: 0,
  };
  setFont(ctx, 700, 27 * s, rc.sans, 0);
  const bubbleLines = wrapLines(ctx, bubbleText, bubbleBox.w - 46 * s, 4);
  bubbleBox.h = Math.max(84 * s, bubbleLines.length * 34 * s + 44 * s);
  ctx.save();
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4 * s;
  roundRectPath(ctx, bubbleBox, 26 * s);
  ctx.fill();
  // Tail.
  ctx.beginPath();
  ctx.moveTo(bubbleBox.x + 42 * s, bubbleBox.y + bubbleBox.h - 4 * s);
  ctx.lineTo(bubbleBox.x + 20 * s, bubbleBox.y + bubbleBox.h + 30 * s);
  ctx.lineTo(bubbleBox.x + 74 * s, bubbleBox.y + bubbleBox.h - 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, bubbleBox, 26 * s);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  bubbleLines.forEach((line, index) => {
    ctx.fillText(line, bubbleBox.x + 23 * s, bubbleBox.y + 22 * s + index * 34 * s);
  });
  ctx.restore();
  pushBoxRegion(rc, "speechBubbleText", bubbleBox);

  // Caption box over lower panel.
  const captionText = project.captionText.trim() || "PANEL 01";
  const capBox: Box = {
    x: panels[1].x + 16 * s,
    y: panels[1].y + panels[1].h - 74 * s,
    w: Math.min(panels[1].w - 32 * s, 560 * s),
    h: 56 * s,
  };
  ctx.save();
  ctx.fillStyle = ink;
  ctx.fillRect(capBox.x, capBox.y, capBox.w, capBox.h);
  ctx.fillStyle = paper;
  setFont(ctx, 600, 20 * s, rc.mono, 1.6 * s);
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  const capValue = captionText.toUpperCase();
  let capSize = 20 * s;
  while (capSize > 11 * s && ctx.measureText(capValue).width > capBox.w - 28 * s) {
    capSize *= 0.94;
    setFont(ctx, 600, capSize, rc.mono, 1.6 * s);
  }
  ctx.fillText(capValue, capBox.x + 14 * s, capBox.y + capBox.h / 2 + 1 * s);
  ctx.restore();
  pushBoxRegion(rc, "captionText", capBox);

  // Title strip below panels.
  const titleTop = panelAreaBottom + 22 * s;
  const bottom = drawTitle(rc, project.title, innerX, titleTop, innerW, 92 * s, 1, ink);
  drawSingleLine(rc, project.subtitle, innerX, bottom + 34 * s, innerW * 0.8, 20 * s, p.muted, "mono", 600, "subtitle", true, 2.4 * s);

  // Badge chip top right above panel.
  setFont(ctx, 700, 17 * s, rc.mono, 2 * s);
  const badgeLabel = (project.badge || "MANGA").toUpperCase();
  const bw = ctx.measureText(badgeLabel).width + 26 * s;
  const badgeBox = { x: w - m - 18 * s - bw, y: h * 0.03 - 4 * s, w: bw, h: 32 * s };
  ctx.fillStyle = ink;
  ctx.fillRect(badgeBox.x, badgeBox.y, badgeBox.w, badgeBox.h);
  ctx.fillStyle = paper;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeLabel, badgeBox.x + badgeBox.w / 2, badgeBox.y + 17 * s);
  ctx.textAlign = "left";
  rc.regions.push({ key: "badge", ...badgeBox });

  drawFooter(rc, { right: `MANGA / ${project.mangaLayout.toUpperCase()}` });
  finishEffects(rc);
}

/* ------------------------------------------------------------------ */
/* Event pass                                                          */
/* ------------------------------------------------------------------ */

function drawEventPass(rc: RenderCtx) {
  const { ctx, w, h, p, project } = rc;
  const rng = mulberry32(hashString(project.id + project.title));
  const meta = templateMeta[project.template];

  if (w / h > 1.55) {
    // Horizontal ticket 1200x500.
    const s = h / 500;
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, w, h);
    // Body texture.
    ctx.fillStyle = hexA(p.accent, 0.08);
    ctx.beginPath();
    ctx.arc(w * 0.42, h * 1.05, h * 0.7, 0, Math.PI * 2);
    ctx.fill();

    const stubW = w * 0.235;
    ctx.fillStyle = p.accent;
    ctx.fillRect(0, 0, stubW, h);

    // Perforation.
    ctx.strokeStyle = hexA(p.ink, 0.35);
    ctx.lineWidth = 2 * s;
    ctx.setLineDash([10 * s, 9 * s]);
    ctx.beginPath();
    ctx.moveTo(stubW, 12 * s);
    ctx.lineTo(stubW, h - 12 * s);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = p.ink;
    [0, h].forEach((cy) => {
      ctx.beginPath();
      ctx.arc(stubW, cy, 18 * s, 0, Math.PI * 2);
      ctx.fill();
    });

    // Stub content.
    ctx.save();
    ctx.translate(stubW * 0.5, h * 0.5);
    ctx.rotate(-Math.PI / 2);
    setFont(ctx, 900, 118 * s, rc.display, -2 * s);
    ctx.fillStyle = p.accentInk;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("PASS", 0, 0);
    ctx.restore();
    setFont(ctx, 700, 16 * s, rc.mono, 2.5 * s);
    ctx.fillStyle = p.accentInk;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(project.eventMeta.serial || "PC-0000", 20 * s, 20 * s);
    ctx.textAlign = "right";
    ctx.fillText("ADMIT ONE", stubW - 20 * s, h - 36 * s);
    ctx.textAlign = "left";

    // Artwork thumbnail.
    const art: Box = { x: stubW + 34 * s, y: 42 * s, w: 190 * s, h: h - 84 * s };
    paintArt(rc, art, { radius: 14 * s });
    ctx.strokeStyle = hexA(p.ink, 0.5);
    ctx.lineWidth = 2 * s;
    roundRectPath(ctx, art, 14 * s);
    ctx.stroke();

    const contentX = art.x + art.w + 36 * s;
    const rightEdge = w - 44 * s;
    // Badge row + title.
    drawBadge(rc, contentX, 52 * s, 16 * s, p.ink, p.bg);
    const titleBottom = drawTitle(rc, project.title, contentX, 106 * s, w * 0.36, 92 * s, 1, p.ink);
    drawSingleLine(rc, project.subtitle, contentX, titleBottom + 30 * s, w * 0.34, 20 * s, p.accent, "mono", 700, "subtitle", true, 2.4 * s);

    // Meta grid.
    const metaTop = 250 * s;
    const colW = w * 0.145;
    const fields: Array<{ key: EditableKey; label: string; value: string; col: number; row: number }> = [
      { key: "eventMeta.date", label: "DATE", value: project.eventMeta.date, col: 0, row: 0 },
      { key: "eventMeta.time", label: "TIME", value: project.eventMeta.time, col: 1, row: 0 },
      { key: "eventMeta.venue", label: "VENUE", value: project.eventMeta.venue, col: 0, row: 1 },
      { key: "eventMeta.serial", label: "SERIAL", value: project.eventMeta.serial, col: 1, row: 1 },
    ];
    fields.forEach((field) => {
      const fx = contentX + field.col * colW;
      const fy = metaTop + field.row * 86 * s;
      setFont(ctx, 500, 14 * s, rc.mono, 2.4 * s);
      ctx.fillStyle = p.muted;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(field.label, fx, fy);
      setFont(ctx, 700, 25 * s, rc.mono, 0.6 * s);
      ctx.fillStyle = p.ink;
      let value = field.value.toUpperCase();
      while (ctx.measureText(value).width > colW - 18 * s && value.length > 3) {
        value = value.slice(0, -2);
      }
      ctx.fillText(value, fx, fy + 24 * s);
      rc.regions.push({ key: field.key, x: fx, y: fy, w: colW - 16 * s, h: 56 * s });
    });

    // Barcode + QR.
    const barcodeW = w * 0.145;
    drawBarcode(ctx, rightEdge - barcodeW, 66 * s, barcodeW, 88 * s, project.eventMeta.serial, p.ink, hexA(p.bg, 0.9));
    drawQr(ctx, rightEdge - 92 * s, 196 * s, 92 * s, project.eventMeta.serial, p.ink, hexA(p.bg, 0.9));
    setFont(ctx, 500, 12 * s, rc.mono, 2 * s);
    ctx.fillStyle = p.muted;
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillText("SCAN AT DOOR", rightEdge, 296 * s);
    ctx.textAlign = "left";

    // Ticket border.
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 3 * s;
    ctx.strokeRect(10 * s, 10 * s, w - 20 * s, h - 20 * s);

    // Fine print strip.
    ctx.fillStyle = hexA(p.ink, 0.08);
    ctx.fillRect(stubW + 1, h - 46 * s, w - stubW - 1, 46 * s);
    setFont(ctx, 500, 12.5 * s, rc.mono, 2.2 * s);
    ctx.fillStyle = p.muted;
    ctx.textBaseline = "middle";
    ctx.fillText(`POLITE CHAOS PRESENTS / ${meta.code} / NON-TRANSFERABLE / KEEP THIS STUB`, contentX, h - 23 * s);
    void rng;
    finishEffects(rc);
    return;
  }

  // Vertical pass (post/story/card).
  const s = w / 1080;
  const m = w * 0.06;
  drawBackdrop(rc);
  const headerH = h * 0.155;
  ctx.fillStyle = p.accent;
  ctx.fillRect(0, 0, w, headerH);
  ctx.fillStyle = p.accentInk;
  setFont(ctx, 900, 62 * s, rc.display, 2 * s);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("EVENT PASS", m, headerH * 0.5);
  setFont(ctx, 600, 18 * s, rc.mono, 2.4 * s);
  ctx.textAlign = "right";
  ctx.fillText(project.eventMeta.serial || "PC-0000", w - m, headerH * 0.5);
  ctx.textAlign = "left";

  let cursor = headerH + h * 0.055;
  const titleBottom = drawTitle(rc, project.title, m, cursor, w - m * 2, 132 * s, 2, p.ink);
  drawSingleLine(rc, project.subtitle, m, titleBottom + 36 * s, w - m * 2, 24 * s, p.accent, "mono", 700, "subtitle", true, 2.8 * s);
  drawBadge(rc, w - m - 250 * s, headerH + h * 0.03, 19 * s, p.ink, p.bg);

  const art: Box = { x: m, y: titleBottom + 78 * s, w: w - m * 2, h: h * 0.24 };
  paintArt(rc, art, { radius: 24 * s });
  ctx.strokeStyle = hexA(p.ink, 0.5);
  ctx.lineWidth = 2.5 * s;
  roundRectPath(ctx, art, 24 * s);
  ctx.stroke();

  // Meta grid.
  const gridTop = art.y + art.h + 42 * s;
  const colW = (w - m * 2) / 2;
  const fields: Array<{ key: EditableKey; label: string; value: string; col: number; row: number }> = [
    { key: "eventMeta.date", label: "DATE", value: project.eventMeta.date, col: 0, row: 0 },
    { key: "eventMeta.time", label: "TIME", value: project.eventMeta.time, col: 1, row: 0 },
    { key: "eventMeta.venue", label: "VENUE", value: project.eventMeta.venue, col: 0, row: 1 },
    { key: "eventMeta.serial", label: "SERIAL", value: project.eventMeta.serial, col: 1, row: 1 },
  ];
  fields.forEach((field) => {
    const fx = m + field.col * colW;
    const fy = gridTop + field.row * (h * 0.105);
    setFont(ctx, 500, 16 * s, rc.mono, 2.6 * s);
    ctx.fillStyle = p.muted;
    ctx.textBaseline = "top";
    ctx.fillText(field.label, fx, fy);
    setFont(ctx, 700, 30 * s, rc.mono, 0.5 * s);
    ctx.fillStyle = p.ink;
    const value = field.value.toUpperCase();
    let size = 30 * s;
    while (ctx.measureText(value).width > colW - 24 * s && size > 15 * s) {
      size *= 0.94;
      setFont(ctx, 700, size, rc.mono, 0.5 * s);
    }
    ctx.fillText(value, fx, fy + 28 * s);
    rc.regions.push({ key: field.key, x: fx, y: fy, w: colW - 20 * s, h: 62 * s });
  });

  // Bottom stub with perforation.
  const stubTop = h - h * 0.17;
  ctx.strokeStyle = hexA(p.ink, 0.45);
  ctx.lineWidth = 2 * s;
  ctx.setLineDash([12 * s, 10 * s]);
  ctx.beginPath();
  ctx.moveTo(0, stubTop);
  ctx.lineTo(w, stubTop);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = p.ink;
  [-1, 1].forEach((dir) => {
    ctx.beginPath();
    ctx.arc(dir === -1 ? 0 : w, stubTop, 20 * s, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = p.bg;
  drawBarcode(ctx, m, stubTop + 26 * s, w * 0.42, h * 0.075, project.eventMeta.serial, p.ink, p.bg);
  drawQr(ctx, w - m - 86 * s, stubTop + 20 * s, 86 * s, project.eventMeta.serial, p.ink, p.bg);
  setFont(ctx, 500, 15 * s, rc.mono, 2.2 * s);
  ctx.fillStyle = p.muted;
  ctx.textBaseline = "top";
  ctx.fillText("ADMIT ONE / VALID ALL NIGHT", m, stubTop + h * 0.105);
  finishEffects(rc);
}

/* ------------------------------------------------------------------ */
/* Landscape (wallpaper / non-event ticket)                            */
/* ------------------------------------------------------------------ */

function drawLandscape(rc: RenderCtx) {
  const { ctx, w, h, p, project } = rc;
  const s = h / 1080;
  drawBackdrop(rc);
  const meta = templateMeta[project.template];

  const art: Box = { x: w * 0.045, y: h * 0.075, w: w * 0.44, h: h * 0.85 };
  paintArt(rc, art, { radius: 26 * s });
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 3 * s;
  roundRectPath(ctx, art, 26 * s);
  ctx.stroke();

  const x = w * 0.53;
  const maxW = w * 0.43;
  drawBadge(rc, x, h * 0.085, 20 * s, p.accent, p.accentInk);
  const titleTop = h * 0.17;
  const titleBottom = drawTitle(rc, project.title, x, titleTop, maxW, 150 * s, 3, p.ink);
  drawSingleLine(rc, project.subtitle, x, titleBottom + 44 * s, maxW, 24 * s, p.muted, "mono", 600, "subtitle", true, 2.6 * s);

  if (project.template === "gaming") {
    const stats: Array<{ label: string; value: number }> = [
      { label: "POWER", value: project.stats.power },
      { label: "SPEED", value: project.stats.speed },
      { label: "STRATEGY", value: project.stats.strategy },
      { label: "RARITY", value: project.stats.rarity },
    ];
    const barsTop = titleBottom + 110 * s;
    stats.forEach((stat, index) => {
      const y = barsTop + index * 62 * s;
      setFont(ctx, 700, 20 * s, rc.mono, 2.4 * s);
      ctx.fillStyle = p.ink;
      ctx.textBaseline = "alphabetic";
      ctx.fillText(stat.label, x, y);
      ctx.textAlign = "right";
      ctx.fillStyle = p.muted;
      ctx.fillText(String(stat.value).padStart(2, "0"), x + maxW, y);
      ctx.textAlign = "left";
      const track = { x, y: y + 14 * s, w: maxW, h: 10 * s };
      roundRectPath(ctx, track, 5 * s);
      ctx.fillStyle = hexA(p.ink, 0.14);
      ctx.fill();
      roundRectPath(ctx, { ...track, w: track.w * Math.min(1, stat.value / 100) }, 5 * s);
      ctx.fillStyle = index === 3 ? p.accentAlt : p.accent;
      ctx.fill();
    });
    // Decorative holo strip when foil is off too.
    if (project.effects.holoFoil) {
      ctx.fillStyle = hexA(p.accent, 0.16);
      ctx.fillRect(x, h - 148 * s, maxW, 8 * s);
    }
  } else if (project.template === "manga") {
    const capBox: Box = { x, y: titleBottom + 90 * s, w: maxW, h: 68 * s };
    ctx.fillStyle = "#141211";
    ctx.fillRect(capBox.x, capBox.y, capBox.w, capBox.h);
    ctx.fillStyle = "#F2EEE3";
    setFont(ctx, 600, 20 * s, rc.mono, 1.8 * s);
    ctx.textBaseline = "middle";
    ctx.fillText((project.speechBubbleText || "…").toUpperCase().slice(0, 46), capBox.x + 16 * s, capBox.y + capBox.h / 2);
    pushBoxRegion(rc, "speechBubbleText", capBox);
    ctx.fillStyle = p.muted;
    setFont(ctx, 500, 18 * s, rc.mono, 2 * s);
    ctx.textBaseline = "top";
    ctx.fillText((project.captionText || "").toUpperCase(), x, titleBottom + 188 * s);
  } else {
    const tags = project.template === "3d-poster"
      ? ["RIM LIGHT 04", paletteById(project.paletteId).name.toUpperCase(), "OCTANE / 8K"]
      : [meta.code, paletteById(project.paletteId).name.toUpperCase(), "STUDIO EDITION"];
    let tagY = titleBottom + 92 * s;
    tags.forEach((tag, index) => {
      const tw = maxW * 0.58 - index * 18 * s;
      ctx.strokeStyle = hexA(p.ink, 0.28);
      ctx.lineWidth = 1.5 * s;
      roundRectPath(ctx, { x, y: tagY, w: tw, h: 42 * s }, 21 * s);
      ctx.stroke();
      setFont(ctx, 600, 17 * s, rc.mono, 2 * s);
      ctx.fillStyle = p.ink;
      ctx.textBaseline = "middle";
      ctx.fillText(tag, x + 18 * s, tagY + 22 * s);
      tagY += 54 * s;
    });
  }

  drawFooter(rc, { right: `${meta.code} / ${Math.round(w)}×${Math.round(h)}` });
  finishEffects(rc);
}

/* ------------------------------------------------------------------ */
/* Entry                                                               */
/* ------------------------------------------------------------------ */

export function drawArtwork(
  ctx: Ctx,
  project: StudioProject,
  width: number,
  height: number,
  img: HTMLImageElement | null = null,
): HitRegion[] {
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.filter = "none";
  ctx.shadowBlur = 0;
  const rc: RenderCtx = {
    ctx,
    project,
    p: paletteById(project.paletteId),
    w: width,
    h: height,
    img,
    display: cssFamily("--font-big-shoulders", '"Arial Narrow", sans-serif'),
    mono: cssFamily("--font-geist-mono", '"Courier New", monospace'),
    sans: cssFamily("--font-neue", '"Helvetica Neue", Arial, sans-serif'),
    regions: [],
  };

  if (project.template === "event-pass") {
    drawEventPass(rc);
  } else if (width / height > 1.5) {
    drawLandscape(rc);
  } else if (project.template === "anime") {
    drawAnime(rc);
  } else if (project.template === "gaming") {
    drawGaming(rc);
  } else if (project.template === "3d-poster") {
    draw3dPoster(rc);
  } else {
    drawManga(rc);
  }
  ctx.restore();
  return rc.regions;
}

const imageCache = new Map<string, Promise<HTMLImageElement>>();

export function loadArtImage(src: string): Promise<HTMLImageElement> | null {
  if (!src || typeof window === "undefined") return null;
  let pending = imageCache.get(src);
  if (!pending) {
    pending = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => {
        imageCache.delete(src);
        reject(new Error("IMAGE_LOAD_FAILED"));
      };
      img.src = src;
    });
    imageCache.set(src, pending);
  }
  return pending;
}

export async function renderArtworkToCanvas(
  canvas: HTMLCanvasElement,
  project: StudioProject,
  format: ExportFormat = project.exportFormat,
  opts: { maxWidth?: number } = {},
): Promise<HitRegion[]> {
  const logical = formatDimensions(format);
  const scale = opts.maxWidth ? Math.min(1, opts.maxWidth / logical.width) : 1;
  const width = Math.round(logical.width * scale);
  const height = Math.round(logical.height * scale);
  const dpr = opts.maxWidth ? 1 : Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  let img: HTMLImageElement | null = null;
  const pending = loadArtImage(project.imageUrl);
  if (pending) {
    try {
      img = await pending;
    } catch {
      img = null;
    }
  }
  const regions = drawArtwork(ctx, project, width, height, img);
  if (scale === 1) return regions;
  return regions.map((region) => ({
    ...region,
    x: region.x / scale,
    y: region.y / scale,
    w: region.w / scale,
    h: region.h / scale,
  }));
}

export async function exportArtworkBlob(project: StudioProject, format: ExportFormat): Promise<Blob> {
  const { width, height } = formatDimensions(format);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("CANVAS_UNAVAILABLE");
  let img: HTMLImageElement | null = null;
  const pending = loadArtImage(project.imageUrl);
  if (pending) {
    try {
      img = await pending;
    } catch {
      img = null;
    }
  }
  drawArtwork(ctx, project, width, height, img);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("EXPORT_FAILED"));
    }, "image/png");
  });
}
