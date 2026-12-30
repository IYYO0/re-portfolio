# Re:Portfolio — Dario

Personal portfolio for **Muhammad Dario Eshan**, an AI engineering student from Bekasi. A warm, editorial single-page site with a light-first design, a dark mode, and a little Re:Zero-inspired loop magic.

| Light | Dark |
| --- | --- |
| ![Light mode](docs/preview-light.png) | ![Dark mode](docs/preview-dark.png) |

## Highlights

- **Warm editorial design** — serif display type, hand-written notes, a paper-and-ink palette, custom Subaru-inspired accents, and self-hosted fonts.
- **Light / dark theme with circular reveal** — defaults to light, remembers your choice in `localStorage`, and grows the new theme from the toggle using the View Transitions API. Falls back cleanly when unsupported and skips the animation for `prefers-reduced-motion`.
- **Return by Death loop checkpoint** — poke the portrait at the bottom of the page to rewind to the top. The loop counter advances, the hero line changes, a sound cue starts when “FROM ZERO.” appears and plays through after the overlay, and after three loops a memory echo unlocks.
- **Selected work** — project cards with live preview captures, detail reveals, and links to the deployed app.
- **Guestbook** — a conversation-style message board inside the Contact section with name or anonymous posting, replies, timestamps, badges, and a 300-character limit. Messages persist in the browser by default and can sync across visitors through a Firebase Realtime Database REST endpoint.
- **GitHub activity** — a contribution heatmap rendered from a static public snapshot, with no runtime API request and a view-triggered count-up for the total.
- **React Bits accents** — free React Bits components add warm light rays and paper grain to the hero, a pointer spotlight on skill cards, soft-focus word reveals for headlines and loop lines, a count-up contribution total, and small click sparks across the page. Every effect is decorative, gated by reduced-motion preferences, and leaves a readable static fallback.
- **Scroll-following stickman** — a small companion docked along the content edge that drifts with the scroll. Say hi to trigger the easter egg: each click changes its pose and removes one of its six body parts, with the head last; losing it restarts the loop like the portrait does.
- **Smooth scrolling** — Lenis smooths wheel and anchor scrolling while keeping native touch and keyboard scrolling, and switches off automatically for `prefers-reduced-motion`.
- **Polished motion and accessibility** — sticky checkpoint navigation, scroll reveals, cursor sigil, keyboard-friendly controls, semantic landmarks, and reduced-motion alternatives.

## Tech stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite 8](https://vite.dev/)
- Custom CSS with design tokens
- [GSAP](https://gsap.com/) + ScrollTrigger for motion
- [Lenis](https://lenis.darkroom.engineering/) for smooth scrolling
- Free [React Bits](https://reactbits.dev/) components: `LightRays`, `Noise`, `SpotlightCard`, `BlurText`, `CountUp`, and `ClickSpark`
- [Vitest](https://vitest.dev/) + Testing Library
- Self-hosted Instrument Serif, Inter, and Caveat fonts (SIL Open Font License)

## Getting started

Requires Node.js `^20.19.0` or `>=22.12.0`.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

### Guestbook storage

By default, guestbook messages (plus a few seeded conversation starters) are stored in `localStorage`, so posting works without a backend and comments only exist in that visitor's browser. Each message has a **Remove** action in local mode; removing a seeded comment or all comments only affects that browser.

To share messages across visitors, set these Vite environment variables to a Firebase Realtime Database:

```bash
VITE_GUESTBOOK_DB_URL=https://your-project-default-rtdb.firebaseio.com
VITE_GUESTBOOK_DB_PATH=guestbook # optional, defaults to "guestbook"
```

Deploy [`firebase.rules.json`](firebase.rules.json) to the Realtime Database (or paste it into the Firebase Console rules editor). The rules:

- allow public reads and create-only writes, so visitors cannot edit existing messages
- validate the name/message lengths, timestamp shape, and reply fields server-side
- keep deletes restricted to the Firebase Console (where the owner can remove any message)

The sync adapter only uses `fetch` against the Realtime Database REST API, so no Firebase SDK or extra dependency is needed. Message text is always rendered as plain text by React (no `dangerouslySetInnerHTML`), and the client strips control/invisible characters and caps field lengths before posting or displaying. Do not put a Firebase admin secret in a `VITE_*` variable—those values are public in the frontend bundle. A public write endpoint can still receive spam; add Firebase App Check, authentication, or a Cloud Function with rate limiting before using it as a high-traffic public board.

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
│   └── reactbits/          # Copied React Bits components + license notice
├── data/
│   ├── profile.ts          # Bio, projects, skills, links, approach, focus
│   └── github.ts           # Static GitHub contribution snapshot + helpers
├── hooks/                  # Theme, reduced-motion, scroll motion, loop state, guestbook
├── lib/                    # GSAP setup, environment guards, guestbook adapters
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

## Credits

The free [React Bits](https://reactbits.dev/) components used in this project (`LightRays`, `Noise`, `SpotlightCard`, `BlurText`, `CountUp`, and `ClickSpark`) are Copyright (c) 2026 David Haz and licensed under MIT + Commons Clause. The license text is included at `src/components/reactbits/LICENSE.md`.

## Version

**v1.0.0** — first public release.

## Connect

- GitHub: [@IYYO0](https://github.com/IYYO0)
- Instagram: [@mhmddryo_](https://www.instagram.com/mhmddryo_/)
- Email: [muhammaddarioeshan@gmail.com](mailto:muhammaddarioeshan@gmail.com)
