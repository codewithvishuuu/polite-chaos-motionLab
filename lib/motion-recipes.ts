export const accents = {
  orange: { color: "#FF5A00", ink: "#EAEAE2" },
  blue: { color: "#2434C8", ink: "#EAEAE2" },
  mint: { color: "#00C896", ink: "#141211" },
  lime: { color: "#9CE600", ink: "#141211" },
} as const;

export type Accent = keyof typeof accents;

export const easings = {
  "power3.inOut": { css: "cubic-bezier(0.65, 0, 0.35, 1)", points: [0.65, 0, 0.35, 1] },
  "expo.out": { css: "cubic-bezier(0.16, 1, 0.3, 1)", points: [0.16, 1, 0.3, 1] },
  "back.out(1.7)": { css: "cubic-bezier(0.34, 1.56, 0.64, 1)", points: [0.34, 1.56, 0.64, 1] },
  "circ.out": { css: "cubic-bezier(0, 0.55, 0.45, 1)", points: [0, 0.55, 0.45, 1] },
} as const;

export type EaseName = keyof typeof easings;

export const recipes = [
  { id: "wave", title: "Organic Wave", when: "Hide a route change behind a full-bleed, liquid SVG sweep.", detail: "0.64s · power3.inOut", selector: null },
  { id: "showreel", title: "Pinned Showreel", when: "Hold one visual while the story unfolds with scroll.", detail: "ScrollTrigger · Pin", selector: "[aria-label='Polite Chaos showreel']" },
  { id: "folders", title: "Manila Folder Fan", when: "Make an archive feel tactile without obscuring navigation.", detail: "Hover Lift", selector: ".folder" },
  { id: "deck", title: "Stacked Deck", when: "Layer social proof into a scroll-controlled card stack.", detail: "5 Cards · Pin", selector: "[aria-labelledby='testimonials-title']" },
  { id: "marquee", title: "Ticker Marquee", when: "Add direction and rhythm to an editorial type row.", detail: "Scroll Scrub", selector: "[aria-label^='Capabilities:'], .marquee-shell" },
  { id: "scatter", title: "Sticker Scatter", when: "Distribute art around copy while preserving safe bounds.", detail: "Safe Bounds", selector: "footer:has(.scatter-item)" },
  { id: "dvd", title: "DVD Morph Physics", when: "Give a quiet contact page a playful, bouncing companion.", detail: "10 Objects", selector: "[aria-labelledby='contact-title']" },
] as const;

export type RecipeId = (typeof recipes)[number]["id"];

export function themeCss(accent: Accent) {
  return `:root {\n  --accent: ${accents[accent].color};\n  --accent-ink: ${accents[accent].ink};\n}`;
}

export function shareThemeUrl(accent: Accent) {
  const url = new URL(window.location.href);
  url.searchParams.set("accent", accent);
  return url.toString();
}
