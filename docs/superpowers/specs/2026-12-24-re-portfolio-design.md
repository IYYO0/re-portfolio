# Re:Portfolio — Design Document

**Date:** 2026-12-24
**Type:** Small single-page interactive portfolio
**Status:** Awaiting approval

## Intent

A small, impressive one-page personal portfolio that works on mobile and desktop. It is a personal portfolio wrapped in a modern-fantasy aesthetic inspired by Natsuki Subaru (Re:Zero), with one memorable interactive mechanic instead of generic CRUD features.

## Goals

- One-page interactive portfolio, responsive on mobile and desktop.
- Make visitors feel a memorable "wow" through motion and one signature interaction.
- Present personal identity, selected projects, skills, and contact clearly.
- Front-end only: static build, no backend, no database, no auth.
- Easy to edit content from one data file.

## Non-goals / Anti-goals

- No backend, CMS, login, database, or real contact form submission.
- No official anime images, logos, or copyrighted art assets; all visuals are original CSS/SVG.
- No heavy WebGL/Three.js scene; keep the bundle light and fast.
- No generic dashboard/CRUD UI or template-looking AI landing page.

## Constraints

- Stack: Vite + React + TypeScript + custom CSS + a motion library.
- Static build output; deployable to any static host.
- Mobile-first responsiveness, keyboard accessible, respects `prefers-reduced-motion`.
- Content starts as clearly marked placeholder data.

## Approaches considered

1. **Vanilla HTML/CSS/JS, no build** — simplest to deploy, but stateful loop interaction and component structure get messy. Not chosen.
2. **Vite + React + custom CSS + motion library** — clean component/state model, fast static build, good animation ergonomics. **Chosen.**
3. **Next.js full-stack** — unnecessary backend weight for a static one-page portfolio. Not chosen.

Signature interaction alternatives considered: Invisible Providence cursor effect, looping timeline, and Return by Death checkpoint loop. **Return by Death checkpoint loop chosen** as the most iconic and rewarding.

## Visual direction

Modern editorial fantasy using Subaru's Re:Zero Season 5 teaser palette (green cloak + orange scarf) adapted into a dark, contemporary UI:

| Token | Hex | Use |
|---|---|---|
| `--ink` | `#0A0D0C` | Page background, deep near-black green |
| `--forest` | `#173D2E` | Panels, cloak-inspired surfaces |
| `--forest-mid` | `#2E6B4F` | Hover / secondary accent |
| `--amber` | `#E8862D` | Primary accent, scarf-inspired |
| `--amber-soft` | `#F4B25A` | Highlights, focus |
| `--bone` | `#F1E9D8` | Primary text |
| `--mist` | `#9FB2A7` | Secondary text |
| `--crimson` | `#B23A2E` | Death/glitch accent only |

Typography: high-contrast editorial display face paired with a clean sans for body. Subtle rune/sigil SVG accents, grain texture, hairline borders; no neon or generic purple gradients.

## Page structure (one page)

1. **Hero — Checkpoint 0**: name, role, short tagline, primary CTA, interactive sigil trigger.
2. **About — Loop Log**: short bio + a few compact facts.
3. **Projects — Trials**: 3 placeholder project cards with hover/tap reveal details.
4. **Skills — Authorities**: grouped skill list with subtle fantasy labeling.
5. **Contact — Final Checkpoint**: email copy action, social links, footer.
6. **Loop overlay**: full-screen glitch/death transition used by the signature interaction.

Content placeholder lives in a single data module, e.g. `src/data/profile.ts`.

## Signature interaction: Return by Death

- An intentionally clickable crimson/amber sigil ("touch the sigil") is present in the hero.
- On activation: page enters a short death/reset sequence — freeze, desaturate, glitch/rune overlay reading "RETURN BY DEATH", then scroll returns to the top checkpoint (hero).
- A loop counter increments (`LOOP 01 → 02 → ...`) and one hero line changes each loop.
- After **3 loops**, a hidden "memory echo" easter egg unlocks (extra line/card or subtle palette shift), giving the interaction a reward.
- Trigger is optional and safe; user can ignore it and still browse normally.
- Fully keyboard-accessible, with `aria-live` announcement for loop state and an instant, low-motion variant when `prefers-reduced-motion` is enabled.

## Other interactions

- Scroll-reveal of sections, restrained and fast.
- Magnetic/tilt hover on project cards (desktop) + clear tap states (mobile).
- Cursor sigil glow on desktop, disabled on touch.
- Sticky checkpoint nav that highlights the active section.

## Accessibility & performance

- Color contrast at least AA for text.
- Semantic landmarks, focus-visible styles, ESC/space friendly controls.
- Reduced motion path removes glitch/parallax and keeps simple fades.
- No heavy 3D assets; compress/no external anime media; lazy-load non-critical visuals.
- Mobile tested around 360–430px width and desktop 1280–1440px.

## What is left to the builder

- Exact typography pairing/font loading strategy.
- Component/file breakdown and animation timings.
- Actual placeholder copy and project card content.
- Final responsive polish and build verification.
