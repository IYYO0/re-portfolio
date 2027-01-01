# Progress — Re:Portfolio

## Current state

- **Current branch:** `main` (merged from `2026-12-30-website-loop-setup` and pushed to `origin`)
- **Next slice:** automated browser smoke check for theme toggle, loop checkpoint, and guestbook (slice 3 in `ROADMAP.md`).
- **Published releases:** `v1.0.0` (`71bb333`) and `version2` (`9bc2f18`); untouched.
- **Last verification:** `npm test` — 81 tests passing; `npm run build` — passing; Daycast card checked in desktop and mobile Chromium with reduced motion.

## Shipped

### version2 (`9bc2f18`)

- Fixed guestbook nested scrolling under Lenis with `data-lenis-prevent` and regression test.
- Hardened guestbook input sanitization/validation and added local Remove action with tests.
- Configured shared Firebase Realtime Database guestbook and compatible rules in `firebase.rules.json`.
- Added shared guestbook welcome message and verified the Firebase endpoint responds.

### v1.0.0 (`71bb333`)

- Polished interactive portfolio: warm editorial light theme, dark mode, loop checkpoint, smooth scroll, motion/reduced-motion fallbacks, selected work, skills, GitHub activity, stickman, and tests.

## Shipped on `2026-12-30-website-loop-setup`

- Browser title changed to `Re:Portfolio` (`index.html`).
- Navbar orange brand dot markup and related CSS removed (`CheckpointNav.tsx`, `sections.css`, `theme.css`).
- Website Loop integration docs and `AGENTS.md` added on the setup branch.
- Added **Daycast** to `src/data/profile.ts` with preview screenshot `/projects/daycast.webp`, GitHub source link, and source-link labeling in `Projects.tsx`; added regression test in `Sections.test.tsx`.
- Rewrote portfolio copy in `src/data/profile.ts` and section leads to sound plainer and more personal; updated Hero CTA test text.
- Pointed Daycast's preview and main action at the live app (`https://daycast-nu.vercel.app`) and added a separate **View source** button for the GitHub repo.
- Note: 3 accidental test guestbook posts remain in the live Firebase database and need manual deletion in Firebase Console; keep Dario's welcome message.

## Daily log

| Date | Slice | Changed | Verified | Next |
|------|-------|---------|----------|------|
| 2026-12-24 | v1.0.0 | Portfolio polish and interactions | Tests + build | Guestbook sharing |
| 2026-12-28 | version2 | Shared guestbook, rules, nested scroll fix, sanitization, title/nav cleanup | Tests + build + browser | Ship local pending changes |
| 2026-12-30 | Website Loop setup | Global loop skill/commands/starter and portfolio docs | Starter + portfolio tests/build | Review and ship pending changes |
| 2027-01-01 | Add Daycast to portfolio | Daycast entry, preview image, GitHub source-link labels, test | 81 tests + build + desktop/mobile browser | Review and ship pending changes |
| 2027-01-01 | Humanize portfolio copy | Plain, personal bio, project notes, section leads, and microcopy | 81 tests + build | Browser check and push to main |
| 2027-01-01 | Daycast live and source links | Live app links on preview/main action, separate GitHub source button, test | 81 tests + build + browser | Push to main |
