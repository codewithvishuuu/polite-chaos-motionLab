# POLITE CHAOS

> Editorial portfolio and interactive motion lab — a high-craft Next.js experience built around expressive typography, tactile interactions, scroll choreography, and playful physics.

[![Next.js 16.5.2](https://img.shields.io/badge/Next.js-16.5.2-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React 19.3.1](https://img.shields.io/badge/React-19.3.1-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript 5.9.3](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS 4.3.5](https://img.shields.io/badge/Tailwind_CSS-4.3.5-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![GSAP 3.15.1](https://img.shields.io/badge/GSAP-3.15.1-88CE02?style=flat-square&logo=greensock&logoColor=white)](https://gsap.com)
[![Live Demo](https://img.shields.io/badge/Live_Demo-polite--chaos--motionlab.vercel.app-FF5A00?style=flat-square&logo=vercel&logoColor=white)](https://polite-chaos-motionlab.vercel.app)

**Live Demo:** [https://polite-chaos-motionlab.vercel.app](https://polite-chaos-motionlab.vercel.app)

## Preview

| Home Hero | Work Archive |
| --- | --- |
| ![POLITE CHAOS home hero with oversized editorial typography](./docs/screenshots/hero-desktop.png) | ![POLITE CHAOS work archive with stacked manila folders and floating previews](./docs/screenshots/featured-work.png) |
| **Case Study — Citychild** | **Motion Lab — Recipe Drawer** |
| ![Citychild case study page with full-bleed character artwork](./docs/screenshots/case-study.png) | ![Organic Wave motion recipe drawer with live preview, easing graph, and code tabs](./docs/screenshots/motion-lab.png) |
| **Stories Viewer** | **Mobile View** |
| ![Full-screen Stories viewer with segmented progress bars](./docs/screenshots/stories.png) | <img src="./docs/screenshots/mobile-view.png" width="260" alt="POLITE CHAOS mobile home view" /> |

## Overview

POLITE CHAOS is a unified Next.js App Router site combining an editorial studio portfolio with an interactive motion lab. Six character-driven case studies live alongside a full-screen stories viewer, a physics-driven contact playground, a command palette, a live recipe inspector, and a two-game micro-arcade. Everything is client-rendered from local data and static assets — there is no standalone backend, database, or `app/api` route.

## Key Features

- **Editorial art direction** — locally hosted Big Shoulders Display, Neue Montreal, and Geist Mono typography, warm bone/ink palette, film grain overlay, and oversized display headlines.
- **Preloader and intro sequence** — cycling artwork cards and a progress counter that hand off to staggered GSAP hero reveals. Skipped automatically for `prefers-reduced-motion`.
- **Wave route transitions** — full-bleed organic SVG wave sweeping across route changes (`0.64s`, `power3.inOut`), wired through a custom `TransitionLink`.
- **Smooth scrolling and scroll choreography** — Lenis smooth scroll with GSAP ScrollTrigger pinned/scrubbed sections, including the showreel, testimonials deck, capabilities marquee, and footer sticker scatter.
- **Work archive and case studies** — interactive manila folders at `/work` with hover lift and peek previews, plus six statically generated case studies at `/work/[slug]` with galleries, specs, credits, and next-project navigation.
- **Pinned showreel** — scroll-driven scale reveal with six cycling frames and an opt-in showreel audio track that starts muted.
- **Stories viewer** — full-screen `/stories` viewer with segmented auto-advancing progress bars, keyboard/arrow navigation, and story artwork.
- **Studio and contact playgrounds** — `/studio` introduces the team and disciplines marquee; `/contact` offers object switching, copy-to-clipboard email, a draggable sticker gravity field, and a Konami-code Easter egg.
- **Living Motion Lab** — toggle **LAB** inspect mode to reveal recipe tags around live interactions, then open the Recipe Drawer for a live preview, duration slider, four easing curves, an SVG easing graph, and copyable **GSAP / React**, **CSS**, and **AI Prompt** snippets. Seven recipes: Organic Wave, Pinned Showreel, Manila Folder Fan, Stacked Deck, Ticker Marquee, Sticker Scatter, and DVD Morph Physics.
- **Command palette** — `Ctrl+K` / `?K` opens a searchable command palette covering pages, case studies, motion recipes, accent themes, SFX, inspect mode, gravity, and the arcade, with full keyboard navigation.
- **Accent themes and shareable URLs** — switch between orange, blue, mint, and lime accents from the menu or palette, copy a shareable `?accent=` URL, or copy the generated `:root` CSS variables.
- **Micro-arcade** — **Sticker Rush** and **Guess the Easing** mini-games in an accessible modal, with a downloadable Canvas score card.
- **Optional Web Audio SFX** — synthesized tick, whoosh, pop, and chime sounds via `AudioContext`; off by default and persisted in `localStorage`.
- **Accessibility and responsiveness** — skip-to-content link, focus-trapped dialogs, visible focus styles, ARIA labels, reduced-motion fallbacks, and layouts tested from `390px` mobile through `1440px` desktop.
- **Production metadata** — per-route titles and descriptions, Open Graph and Twitter cards, generated `robots.txt` and `sitemap.xml` (using Vercel's production URL when deployed).

## Tech Stack

| Layer | Package / Tool | Version |
| --- | --- | --- |
| Framework | Next.js (App Router, Turbopack) | 16.5.2 |
| UI runtime | React / React DOM | 19.3.1 |
| Language | TypeScript (`strict`) | 5.9.3 |
| Styling | Tailwind CSS 4 + `@tailwindcss/postcss` | 4.3.5 |
| Motion | GSAP + ScrollTrigger | 3.15.1 |
| Smooth scroll | Lenis | 1.3.31 |
| Icons | lucide-react | 1.93.0 |
| Fonts | `next/font/local` with bundled font files | — |

## Architecture & Folder Structure

Frontend pages, server components, metadata routes, and client interactions all live in **one root-level Next.js App Router application** — there is no separate frontend/backend split. All portfolio content is typed local data, and the only server-side surface is static generation plus `robots.txt` and `sitemap.xml`.

```text
.
├── app/                        # App Router routes, layout, metadata, globals
│   ├── contact/page.tsx
│   ├── sample-project/page.tsx # Redirects to /work/gunmetal-dream
│   ├── stories/page.tsx
│   ├── studio/page.tsx
│   ├── work/[slug]/page.tsx    # Static case study pages
│   ├── work/page.tsx
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   ├── icon.png
│   ├── robots.ts
│   └── sitemap.ts
├── components/
│   ├── contact/                # ContactPlayground, GravityField
│   ├── home/                   # Hero, Showreel, FeaturedWork, Testimonials, CapabilitiesMarquee, Collective, SecretDepartment, Arcade
│   ├── project/                # ProjectGallery, ProjectLabCard
│   ├── site/                   # SiteProvider, Header, MenuOverlay, Preloader, WaveTransition, TransitionLink, CommandPalette, RecipeDrawer, InspectLayer, Footer, etc.
│   ├── stories/                # StoriesViewer
│   ├── studio/                 # StudioHero, MindsAtWork, DisciplinesMarquee
│   └── work/                   # WorkFolders
├── lib/
│   ├── data.ts                 # Testimonials, stories, nav links, scatter objects
│   ├── motion-recipes.ts       # Accent themes, easings, recipe definitions
│   ├── projects.ts             # Six case studies and gallery data
│   └── sound.ts                # Web Audio synthesized SFX
├── public/                     # Artwork, fonts, showreel frames, stickers, stories
├── docs/screenshots/           # README screenshots
├── scripts/lab-smoke.mjs       # Optional Chrome DevTools Protocol smoke test
├── AGENTS.md
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

### Routes

| Route | Description |
| --- | --- |
| `/` | Home — hero, pinned showreel, featured work, testimonials, capabilities marquee, collective, secret department arcade |
| `/work` | Stacked manila folder archive of all six projects |
| `/work/citychild` | Case study — Citychild |
| `/work/chrome-saint` | Case study — Chrome Saint |
| `/work/gunmetal-dream` | Case study — Gunmetal Dream |
| `/work/stoneface` | Case study — Stoneface |
| `/work/amber-cloak` | Case study — Amber Cloak |
| `/work/paper-blade` | Case study — Paper Blade |
| `/studio` | Studio intro, team cards, disciplines marquee |
| `/stories` | Full-screen stories viewer |
| `/contact` | Contact playground and gravity sticker field |
| `/sample-project` | Redirects to `/work/gunmetal-dream` |

## Getting Started (Local Development)

```bash
git clone https://github.com/codewithvishuuu/polite-chaos-motionLab.git
cd polite-chaos-motionLab
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run typecheck   # TypeScript check with tsc --noEmit
npm run build       # Optimized production build
npm run start       # Serve the production build on port 3000
```

No environment variables are required locally. When deployed to Vercel, metadata, `robots.txt`, and `sitemap.xml` automatically read Vercel's `VERCEL_PROJECT_PRODUCTION_URL`; locally they fall back to `http://localhost:3000`.

### Optional browser smoke test

`scripts/lab-smoke.mjs` exercises routes, reduced-motion behavior, the Recipe Drawer, Command Palette, Micro-Arcade, SFX, shareable themes, and gravity field using Chrome DevTools Protocol and Node built-ins:

1. Start a server (`npm run dev` or `npm run start`).
2. Launch headless Chrome with `--remote-debugging-port=9227`.
3. Run `node scripts/lab-smoke.mjs`.

Set `LAB_URL` to target another server, `CHROME_CDP` to point at another DevTools endpoint, and `LAB_REDUCED_MOTION=off` to run the motion-enabled checks.

## Deployment (Vercel)

The project deploys with zero custom configuration:

- **Root Directory:** `.`
- **Framework Preset:** `Next.js`
- **Build Command:** `npm run build`
- **Install Command:** `npm install` (default)
- **Output Directory:** `.next` (default)

Import `https://github.com/codewithvishuuu/polite-chaos-motionLab` in the Vercel Dashboard, or deploy from the CLI:

```bash
npx vercel --prod
```

Vercel supplies `VERCEL_PROJECT_PRODUCTION_URL` automatically, so canonical URLs, Open Graph images, `robots.txt`, and `sitemap.xml` resolve to the production domain without extra environment variables.

## Author

**Vishal Kumar** — [GitHub @codewithvishuuu](https://github.com/codewithvishuuu)

No license file is included in this repository.
