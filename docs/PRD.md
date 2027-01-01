# Product Requirements — Re:Portfolio

## Idea

- **Project name:** Re:Portfolio
- **One-line pitch:** A warm, editorial single-page portfolio for Muhammad Dario Eshan that presents his work, skills, and personality through memorable interactions rather than a generic resume layout.
- **Owner:** Muhammad Dario Eshan

## Problem and audience

Recruiters, collaborators, and peers need a fast way to understand who Dario is, what he has built, and how to reach him. Most portfolios are static lists of links; this one should make a strong first impression in seconds while staying readable and usable.

## Primary outcome

A visitor explores the selected work, understands Dario's focus, and reaches out through the contact section or guestbook.

## Core features

1. **Editorial hero and profile story** — warm light-first design with a dark mode, serif display type, handwritten notes, and a Re:Zero-inspired loop motif.
2. **Selected work** — project cards with preview images, detail reveals, and live links.
3. **Interactive loop checkpoint** — portrait rewind to the top with a loop counter, changing hero line, sound cue, and third-loop memory echo.
4. **Guestbook** — conversation-style message board in Contact with local persistence by default and optional shared Firebase Realtime Database sync.
5. **GitHub activity and skills** — static contribution heatmap snapshot, skill cards, approach, and now section.
6. **Polished motion and accessibility** — Lenis smooth scrolling, scroll reveals, theme circular reveal, stickman companion, keyboard-friendly controls, and reduced-motion/static fallbacks.

## Non-goals

- No mandatory account system, CMS, or paid backend for core content.
- No replacement of the published `v1.0.0` or `version2` release history.
- No analytics or tracking that compromises visitor privacy.
- No generic template redesign that loses the warm editorial identity.

## Success criteria

- A visitor can understand the portfolio and find contact/work links on mobile and desktop.
- Theme toggle, loop checkpoint, guestbook, and navigation work with keyboard and pointer input.
- Reduced-motion users get readable static fallbacks.
- `npm test` and `npm run build` pass.
- Production deployment on Vercel matches the latest pushed commit.

## Constraints

- **Stack:** Vite 8 + React 19 + TypeScript + custom CSS + Vitest/Testing Library.
- **Deployment:** GitHub `main` connected to Vercel production.
- **Guestbook:** `localStorage` default; shared Firebase Realtime Database REST endpoint when `VITE_GUESTBOOK_DB_URL` is configured. Rules in `firebase.rules.json`.
- **Secrets:** never commit `.env.local` or private keys; only public `VITE_*` values go in frontend env.
- **Compatibility:** preserve existing tests, animations, reduced-motion behavior, and published tags.
