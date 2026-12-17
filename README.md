# POLITE CHAOS — Interactive Motion Lab

> A high-craft interactive web motion playground showcasing Awwwards-style transitions, scroll choreography, folder interactions, and playful physics.

## Preview

| Featured work | Featured work |
| --- | --- |
| ![Polite Chaos featured work — Citychild](./public/featured-work/work-1.jpg) | ![Polite Chaos featured work — Chrome Saint](./public/featured-work/work-2.jpg) |

![Polite Chaos showreel preview](./public/showreel/showreel-frame-1.jpg)

## Key Features

- Preloader with a progress bar and card-cycle reveal
- Full-screen curtain navigation menu with a cursor-aligned hover underline
- Organic SVG wave route transitions (`0.64s` enter and exit; orange by default)
- Lenis smooth scrolling and GSAP ScrollTrigger pinned sections
- Interactive stacked manila folder tabs at `/work` and dynamic case studies at `/work/[slug]`
- Pinned testimonial card stack, disciplines marquee, and scroll opacity reveal
- Full-screen Stories viewer at `/stories` with segmented auto-advancing progress bars
- Interactive 3D sticker scatter footer and DVD-style morphing, bouncing sticker playground at `/contact`
- Opt-in X-Ray inspect tags and seven remixable recipes with live controls, SVG easing graphs, and copyable GSAP/CSS/prompts
- `Ctrl+K` / `⌘K` command palette, shareable accent themes (`?accent=blue|mint|lime|orange`), optional Web Audio SFX, and scroll telemetry
- Two inline arcade games with a downloadable Canvas score card; gravity-and-throw sticker mode on `/contact`

The initial visit stays orange with **Inspect off** and **SFX off**. Open the menu to switch themes or copy a theme link; open a case study to explore its embedded Motion Lab card. No extra runtime dependencies are used for audio, physics, SVG graphs, or score cards.

## Tech Stack

Next.js (App Router) · TypeScript · Tailwind CSS · GSAP + ScrollTrigger · Lenis

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To verify a production build:

```bash
npm run typecheck
npm run build
```

Optional browser smoke test: with the dev server running, start a dedicated headless Chrome with `--remote-debugging-port=9227`, then run `node scripts/lab-smoke.mjs`. Set `LAB_REDUCED_MOTION=off` to repeat with animation enabled. The script uses Chrome's DevTools protocol and Node's built-ins—no test dependency.

## Author / Credits

Built by **Vishal Kumar (vvishuuu)** — [GitHub](https://github.com/codewithvishuuu).
