# Re:Portfolio — Dario

Personal portfolio for **Muhammad Dario Eshan**, an AI engineering student from Bekasi. A warm, editorial single-page site with a light-first design, a dark mode, and a little Re:Zero-inspired loop magic.

| Light | Dark |
| --- | --- |
| ![Light mode](docs/preview-light.png) | ![Dark mode](docs/preview-dark.png) |

## Highlights

- **Warm editorial design** — serif display type, hand-written notes, a paper-and-ink palette, custom Subaru-inspired accents, and self-hosted fonts.
- **Light / dark theme with circular reveal** — defaults to light, remembers your choice in `localStorage`, and grows the new theme from the toggle using the View Transitions API. Falls back cleanly when unsupported and skips the animation for `prefers-reduced-motion`.
- **Return by Death loop checkpoint** — poke the portrait at the bottom of the page to rewind to the top. The loop counter advances, the hero line changes, and after three loops a memory echo unlocks.
- **Selected work** — project cards with live preview captures, detail reveals, and links to the deployed app.
- **GitHub activity** — a contribution heatmap rendered from a static public snapshot, with no runtime API request.
- **Scroll-following stickman** — a small companion docked beside the content on desktop that drifts with the scroll and reacts when poked. Docks as a compact button on mobile.
- **Polished motion and accessibility** — sticky checkpoint navigation, scroll reveals, cursor sigil, keyboard-friendly controls, semantic landmarks, and reduced-motion alternatives.

## Tech stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite 8](https://vite.dev/)
- Custom CSS with design tokens
- [GSAP](https://gsap.com/) + ScrollTrigger for motion
- [Vitest](https://vitest.dev/) + Testing Library
- Self-hosted Instrument Serif, Inter, and Caveat fonts (SIL Open Font License)

## Getting started

Requires Node.js `^20.19.0` or `>=22.12.0`.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run build` | Type-check and build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

## Project structure

```text
src/
├── App.tsx                 # Page composition and shared state
├── components/             # Sections, overlays, theme toggle, stickman, marquee
├── data/
│   ├── profile.ts          # Bio, projects, skills, links, approach, focus
│   └── github.ts           # Static GitHub contribution snapshot + helpers
├── hooks/                  # Theme, reduced-motion, scroll motion, loop state
├── lib/                    # GSAP setup and environment guards
├── styles/                 # Tokens, sections, theme, motion, responsive styles
└── test/                   # Vitest setup
public/
├── fonts/                  # Self-hosted WOFF2 fonts + OFL license files
├── images/                 # Portrait image
└── projects/               # Project preview images
docs/                       # Design docs and README preview screenshots
```

## Editing content

- **Profile, projects, skills, and contact links** live in `src/data/profile.ts`.
- **GitHub contribution heatmap data** lives in `src/data/github.ts`.
- **Colors, typography, spacing, and dark-mode tokens** live in `src/styles/tokens.css`, with component styles in the other files under `src/styles/`.

## Version

**v1.0.0** — first public release.

## Connect

- GitHub: [@IYYO0](https://github.com/IYYO0)
- Instagram: [@mhmddryo_](https://www.instagram.com/mhmddryo_/)
- Email: [muhammaddarioeshan@gmail.com](mailto:muhammaddarioeshan@gmail.com)
