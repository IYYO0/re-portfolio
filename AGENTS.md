# Project instructions — Re:Portfolio

Personal portfolio for Muhammad Dario Eshan. This project uses the **Website Loop** workflow. Read `docs/PRD.md`, `docs/DESIGN.md`, `docs/ROADMAP.md`, and `docs/PROGRESS.md` before changing behavior.

## Commands

- `npm run dev` — Vite development server
- `npm test` — run the full Vitest suite once
- `npm run test:watch` — watch tests
- `npm run build` — TypeScript check and production build
- `npm run preview` — preview the production build

## Stack and structure

- React 19 + TypeScript + Vite 8, custom CSS tokens, GSAP/ScrollTrigger, Lenis, React Bits accents, Vitest + Testing Library.
- `src/components/` — page sections, overlays, theme toggle, stickman, React Bits copies
- `src/data/profile.ts` — bio, projects, skills, links, approach, focus
- `src/data/github.ts` — static contribution snapshot and helpers
- `src/hooks/` — theme, reduced motion, scroll motion, loop state, guestbook
- `src/lib/` — GSAP setup, env guards, guestbook adapters
- `src/styles/` — tokens, sections, theme, motion, responsive styles
- `src/test/setup.ts` — Vitest setup; forces the guestbook onto the local backend
- `public/` — self-hosted fonts, portrait, project previews, audio

## Rules

- Preserve existing portfolio behavior, tests, reduced-motion/static fallbacks, and release history.
- Tags `v1.0.0` (`71bb333`) and `version2` (`9bc2f18`) are published. Never rewrite, move, or force-push them. Ask before creating or pushing a new tag.
- Never commit `.env.local`, Firebase secrets, or API keys. Only public `VITE_*` values belong in frontend code.
- Guestbook tests must stay on the local backend even when `.env.local` points to the shared Firebase Realtime Database.
- Keep the shared guestbook rules in `firebase.rules.json`: public read and validated create-only writes; deletes stay in the Firebase Console.
- Message input is untrusted: render as text, validate lengths/shapes, strip control characters, never inject raw HTML.
- Preserve Lenis nested-scroll behavior with `data-lenis-prevent` on scrollable panels such as the guestbook feed.
- Build one small shippable slice per session in a fresh OpenCode session; update `docs/PROGRESS.md` and `docs/ROADMAP.md` when done so the next session can resume from the docs.
- Add or update tests for changed behavior. Follow test-first where practical.
- Run `npm test` and `npm run build` before claiming work is complete. For UI changes, also verify the main interaction in a browser at desktop and mobile widths and check reduced-motion behavior when relevant.
- Do not push or deploy unless the user asks or invokes `/ship`.
- If `usage-guard` warns `critical` (or free quota is nearly exhausted), stop coding and write a handoff to `docs/PROGRESS.md` (slice, done, not done, files changed, verification, next step), then tell the user to start a fresh session and run `/daily` to continue. Interrupted slice work stays on disk; never reset it.
