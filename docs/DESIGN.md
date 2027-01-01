# Design Direction — Re:Portfolio

## Mood

Warm editorial paper-and-ink, personal notebook, and a little Re:Zero-inspired loop magic. Light-first, with a dark mode that keeps the same warmth instead of turning cold or neon.

## Layout

A single-page narrative with sticky checkpoint navigation:

1. Hero with portrait/checkpoint cue
2. About / story
3. Selected work
4. Skills and approach
5. Now / GitHub activity
6. Contact and guestbook

The page uses generous editorial spacing, display serif headlines, sans body copy, and handwritten annotations as accents.

## Palette and typography

- **Background / surface:** warm paper tones in light mode; deep warm ink in dark mode.
- **Text:** high-contrast ink/cream, muted secondary text.
- **Accent:** Subaru-inspired warm orange/red used sparingly for highlights and focus.
- **Display type:** self-hosted Instrument Serif, with Caveat for handwritten notes and Inter for body/UI.
- **Tokens:** colors, typography, spacing, and dark-mode values live in `src/styles/tokens.css`; component styles live in the other files under `src/styles/`.

## Signature interactions

- **Return by Death loop checkpoint** — poking the portrait rewinds to the top, advances the loop counter, changes the hero line, and unlocks a memory echo after three loops.
- **Theme circular reveal** — the theme grows from the toggle using View Transitions, with a clean fallback and a reduced-motion skip.
- **Scroll-following stickman** — a small companion along the content edge with a click easter egg.
- **Guestbook conversation** — locally persisted by default, optionally synced through Firebase, with sanitized plain-text messages.
- **Lenis smooth scroll** — smooth wheel/anchor scrolling while keeping native touch/keyboard scrolling; disabled for reduced motion. Nested scroll areas such as the guestbook feed use `data-lenis-prevent`.

## Responsive behavior

- Mobile-first layout; no horizontal overflow down to 320px.
- Touch targets remain usable; sticky nav and guestbook controls adapt on narrow screens.
- Project cards and activity heatmap reflow without clipping.

## Accessibility and motion

- Semantic landmarks and headings; keyboard-friendly buttons and controls.
- Visible focus states and sufficient contrast in both themes.
- Every decorative effect is gated by `prefers-reduced-motion` and leaves a readable static fallback.
- Text remains readable without animation or sound.

## Performance

- Self-hosted fonts and optimized images.
- Heavy decorative effects are lazy/decorative and should not block core content.
- Keep dependencies minimal; verify the production bundle stays within Vite's configured warning limit.
