# Re:Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a small, impressive single-page interactive personal portfolio themed around Natsuki Subaru from Re:Zero, responsive on mobile and desktop.

**Architecture:** A Vite + React + TypeScript static single-page app. Content lives in one typed data module; the signature "Return by Death" loop mechanic lives in a testable React hook; presentational section components compose the page with custom CSS design tokens and a motion library for restrained reveal/hover effects.

**Tech Stack:** Node 26, npm 11, Vite, React, TypeScript, custom CSS, `motion` (Framer Motion), Vitest, jsdom, Testing Library. No backend, database, or official anime assets.

**Spec:** `docs/superpowers/specs/2026-12-24-re-portfolio-design.md`

## Global Constraints

- Front-end only static build; no backend, auth, database, or real form submission.
- One-page responsive layout for mobile (360–430px) and desktop (1280–1440px).
- Palette tokens: `--ink #0A0D0C`, `--forest #173D2E`, `--forest-mid #2E6B4F`, `--amber #E8862D`, `--amber-soft #F4B25A`, `--bone #F1E9D8`, `--mist #9FB2A7`, `--crimson #B23A2E`.
- Placeholder content in English, stored in one data module (`src/data/profile.ts`).
- Signature interaction: Return by Death sigil → overlay/glitch → reset to hero checkpoint → loop counter increments; after 3 loops a hidden secret unlocks; ignores clicks during an active transition.
- Accessibility: semantic landmarks, keyboard-accessible sigil, visible focus, `aria-live` loop updates, respects `prefers-reduced-motion`, text contrast AA.
- All visuals are original CSS/SVG; no official anime images/logos.
- Every task ends with passing tests and a git commit.

## Review Focus

- **Rapid / repeated sigil clicks:** clicking while dying/rewinding must not double-increment the loop, stack timers, or get the overlay stuck.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, the death transition must not flash/glitch hard; loop counting and secret unlock still work.
- **Mobile width / touch:** at 360–430px there must be no horizontal overflow and interactive targets must remain tappable.
- **Keyboard & screen reader:** the sigil must be reachable and activatable via keyboard, focus must stay visible, and loop state must be announced without trapping focus.
- **Edited / long content:** changing or lengthening names, descriptions, tags, or links in the data module must not break layout or render unsafe external links.

---

### Task 1: Scaffold Vite + React + TS app with test tooling

**Files:**
- Create: `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `.gitignore`
- Create: `src/main.tsx`, `src/App.tsx`, `src/test/setup.ts`, `src/App.test.tsx`
- Modify: none

**Interfaces:**
- Consumes: none
- Produces: working `npm run dev`, `npm run build`, `npm test`; `App` default export rendering an initial shell containing the text `Re:Portfolio`.

- [ ] **Step 1: Initialize git and install scaffold**

Run in `/home/dario/web`:

```bash
git init
npm init -y
npm install react react-dom motion
npm install -D vite @vitejs/plugin-react typescript @types/react @types/react-dom vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

Create `.gitignore` with `node_modules/`, `dist/`, `.taste-skill/`, `*.log`.

Configure `package.json` scripts: `"dev": "vite"`, `"build": "tsc -b && vite build"`, `"preview": "vite preview"`, `"test": "vitest run"`, `"test:watch": "vitest"`; set `"type": "module"`.

- [ ] **Step 2: Write the failing smoke test**

In `src/App.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders the portfolio brand', () => {
    render(<App />);
    expect(screen.getByText(/Re:Portfolio/i)).toBeInTheDocument();
  });
});
```

`vite.config.ts` uses `react()` plugin and `test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' }`; `src/test/setup.ts` imports `@testing-library/jest-dom/vitest`.

- [ ] **Step 3: Run test to verify it fails**

Run: `npm test -- --run src/App.test.tsx`
Expected: FAIL because `src/App.tsx` does not exist yet.

- [ ] **Step 4: Create minimal app shell and config**

Create `index.html` with root div and preconnect/Google Fonts links for `Cormorant Garamond` (400/600/700 + italic) and `Space Grotesk` (400/500/600/700). Create `src/main.tsx` importing `./styles/base.css` and rendering `<App />`. Create `src/App.tsx` returning `<main><h1>Re:Portfolio</h1></main>`. Create a minimal `src/styles/base.css` (reset margin, ink background, bone text). Create tsconfig files compatible with Vite React TS and include `vitest/globals` types only if needed.

- [ ] **Step 5: Run test and build to verify they pass**

Run: `npm test -- --run src/App.test.tsx && npm run build`
Expected: 1 test passed; production build completes without TypeScript errors.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json index.html vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json .gitignore src/
git commit -m "scaffold vite react typescript portfolio"
```

---

### Task 2: Add profile data module, design tokens, and base styles

**Files:**
- Create: `src/data/profile.ts`, `src/data/profile.test.ts`
- Modify: `src/styles/base.css` (import tokens or define tokens via `src/styles/tokens.css`, imported by `base.css`)
- Create: `src/styles/tokens.css`

**Interfaces:**
- Produces:
  - `Profile` type: `{ name: string; role: string; tagline: string; bio: string; location: string; email: string; socials: SocialLink[]; projects: Project[]; skillGroups: SkillGroup[] }`
  - `SocialLink`: `{ label: string; href: string }`
  - `Project`: `{ id: string; title: string; summary: string; detail: string; tags: string[]; href?: string }`
  - `SkillGroup`: `{ title: string; items: string[] }`
  - `profile: Profile` with placeholder values (name `Your Name`, role `Frontend Developer / Creative Engineer`, 3 projects, 3 skill groups, contact links, external URLs using `https://`).
  - `HERO_LOOP_LINES: string[]` with at least 4 lines, one per loop state, e.g. start `"For you, again and again."` then `"Again."`, `"Once more."`, `"Until it works."`.

- [ ] **Step 1: Write the failing data test**

`src/data/profile.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { HERO_LOOP_LINES, profile } from './profile';

describe('profile data', () => {
  it('has a complete placeholder profile with 3 projects and skills', () => {
    expect(profile.name.length).toBeGreaterThan(0);
    expect(profile.role.length).toBeGreaterThan(0);
    expect(profile.projects).toHaveLength(3);
    expect(profile.projects.every((p) => p.title && p.summary && p.detail && p.tags.length > 0)).toBe(true);
    expect(profile.skillGroups.length).toBeGreaterThanOrEqual(3);
    expect(profile.socials.length).toBeGreaterThanOrEqual(2);
    expect(profile.email).toContain('@');
  });

  it('has a hero line for at least 4 loop states', () => {
    expect(HERO_LOOP_LINES.length).toBeGreaterThanOrEqual(4);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/data/profile.test.ts`
Expected: FAIL because `./profile` does not exist.

- [ ] **Step 3: Implement profile data and tokens**

Create `src/data/profile.ts` with the interfaces and placeholder data above; all URLs `https://`. Create `src/styles/tokens.css` with `:root` tokens exactly matching Global Constraints, plus spacing/radius/font variables (`--font-display: 'Cormorant Garamond', serif`, `--font-sans: 'Space Grotesk', sans-serif`). Import `tokens.css` at top of `src/styles/base.css`, style body background `var(--ink)`, color `var(--bone)`, font-family `var(--font-sans)`, `box-sizing: border-box` for all, and `overflow-x: hidden` safety without hiding focus outlines.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- --run src/data/profile.test.ts`
Expected: 2 tests passed.

- [ ] **Step 5: Commit**

```bash
git add src/data/ src/styles/
git commit -m "add profile data and design tokens"
```

---

### Task 3: Implement and test the Return by Death loop hook

**Files:**
- Create: `src/hooks/useReturnByDeath.ts`, `src/hooks/useReturnByDeath.test.ts`
- Create: `src/hooks/usePrefersReducedMotion.ts`, `src/hooks/usePrefersReducedMotion.test.ts`

**Interfaces:**
- Consumes: none
- Produces:
  - `type LoopPhase = 'idle' | 'dying' | 'rewinding'`
  - `useReturnByDeath(options?: { maxLoops?: number; dyingMs?: number; rewindMs?: number; onCheckpoint?: () => void }): { loopCount: number; phase: LoopPhase; secretUnlocked: boolean; triggerDeath: () => void }`
  - Defaults: `maxLoops = 3`, `dyingMs = 900`, `rewindMs = 450`; `triggerDeath` is a no-op while `phase !== 'idle'`; when dying finishes, calls `onCheckpoint` and enters `rewinding`; when rewinding finishes, increments `loopCount` once and returns to `idle`; `secretUnlocked = loopCount >= maxLoops`.
  - `usePrefersReducedMotion(): boolean` reading `window.matchMedia('(prefers-reduced-motion: reduce)')` with change listener; returns `false` if matchMedia is unavailable.

- [ ] **Step 1: Write failing hook tests**

`src/hooks/useReturnByDeath.test.ts` using `renderHook`, `act`, `vi.useFakeTimers`:

```ts
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useReturnByDeath } from './useReturnByDeath';

afterEach(() => vi.useRealTimers());

it('moves through dying -> rewinding -> idle and increments once', () => {
  vi.useFakeTimers();
  const onCheckpoint = vi.fn();
  const { result } = renderHook(() => useReturnByDeath({ onCheckpoint }));
  act(() => result.current.triggerDeath());
  expect(result.current.phase).toBe('dying');
  act(() => vi.advanceTimersByTime(900));
  expect(onCheckpoint).toHaveBeenCalledTimes(1);
  expect(result.current.phase).toBe('rewinding');
  act(() => vi.advanceTimersByTime(450));
  expect(result.current.phase).toBe('idle');
  expect(result.current.loopCount).toBe(1);
});

it('ignores a second trigger during an active death sequence', () => {
  vi.useFakeTimers();
  const { result } = renderHook(() => useReturnByDeath());
  act(() => { result.current.triggerDeath(); result.current.triggerDeath(); });
  act(() => vi.advanceTimersByTime(1350));
  expect(result.current.loopCount).toBe(1);
});

it('unlocks the secret after 3 completed loops', () => {
  vi.useFakeTimers();
  const { result } = renderHook(() => useReturnByDeath());
  for (let i = 0; i < 3; i++) {
    act(() => result.current.triggerDeath());
    act(() => vi.advanceTimersByTime(1350));
  }
  expect(result.current.loopCount).toBe(3);
  expect(result.current.secretUnlocked).toBe(true);
});
```

`usePrefersReducedMotion.test.ts`: mock `window.matchMedia` returning `{ matches: true, addEventListener, removeEventListener }`; expect `true`; test listener callback changing to `false` updates result; expect `false` when `matchMedia` is undefined.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- --run src/hooks/`
Expected: FAIL because hook modules do not exist.

- [ ] **Step 3: Implement the hooks**

Implement `useReturnByDeath` with `useState`, `useRef` for timer IDs, cleanup on unmount, and exact transition order from Interfaces. Implement `usePrefersReducedMotion` with `useSyncExternalStore` or `useState`+`useEffect` and safe fallback. No timers left after unmount.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- --run src/hooks/`
Expected: all hook tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/hooks/
git commit -m "add return by death loop hook"
```

---

### Task 4: Build Hero, Death overlay, and wire the signature interaction

**Files:**
- Create: `src/components/DeathOverlay.tsx`, `src/components/DeathOverlay.test.tsx`
- Create: `src/components/Hero.tsx`, `src/components/Hero.test.tsx`
- Modify: `src/App.tsx`, `src/App.test.tsx`, `src/styles/base.css` (add hero/overlay styles or separate `src/styles/hero.css`, `src/styles/overlay.css`)
- Create: `src/styles/hero.css`, `src/styles/overlay.css`

**Interfaces:**
- Consumes: `profile`, `HERO_LOOP_LINES` from Task 2; `useReturnByDeath`, `usePrefersReducedMotion` from Task 3.
- Produces:
  - `DeathOverlay({ phase, loopCount }: { phase: LoopPhase; loopCount: number })`: renders nothing when `phase === 'idle'`; otherwise a full-screen `role="alert"`/status overlay with text `RETURN BY DEATH`, a decorative hand/sigil SVG, and a glitch class based on `phase`. Must not trap focus; uses `aria-hidden="true"` on purely decorative art.
  - `Hero({ onTriggerDeath, loopCount, secretUnlocked }: { onTriggerDeath: () => void; loopCount: number; secretUnlocked: boolean })`: renders brand/name, role, tagline/loop line (`HERO_LOOP_LINES[Math.min(loopCount, HERO_LOOP_LINES.length - 1)]`), CTA anchors to `#projects` and `#contact`, visible loop counter `LOOP 0X`, a `<button type="button">` (name includes "touch the sigil") that calls `onTriggerDeath`, and a `aria-live="polite"` status text that announces the loop count/phase when changed (e.g. `Loop 2` / `Loop 3 — memory echo unlocked`). `secretUnlocked` renders a hidden memory-echo line (`MEMORY ECHO // ...`).
  - `App` owns `useReturnByDeath` and `usePrefersReducedMotion`; passes `dyingMs: reduced ? 0 : 900`, `rewindMs: reduced ? 0 : 450`, and `onCheckpoint: () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })`; renders `DeathOverlay` and `Hero`.

- [ ] **Step 1: Write failing component/integration tests**

`Hero.test.tsx`: renders with `onTriggerDeath` mock; click `getByRole('button', { name: /touch the sigil/i })` calls mock; shows `LOOP 01`, and with `loopCount={3} secretUnlocked` shows memory echo text.

`DeathOverlay.test.tsx`: `phase="idle"` renders no `RETURN BY DEATH`; `phase="dying"` renders `RETURN BY DEATH` and decorative SVG has `aria-hidden="true"`.

Extend `src/App.test.tsx`:

```tsx
it('runs the death loop, increments the counter, and unlocks the secret after 3 loops', async () => {
  vi.useFakeTimers();
  render(<App />);
  const sigil = screen.getByRole('button', { name: /touch the sigil/i });
  await act(async () => { fireEvent.click(sigil); });
  expect(screen.getByText(/RETURN BY DEATH/i)).toBeInTheDocument();
  await act(async () => { vi.advanceTimersByTime(1350); });
  expect(screen.getByText(/LOOP 02/i)).toBeInTheDocument();
  // repeat twice more with timers; after third loop secret echo is visible
  vi.useRealTimers();
});
```

Also test rapid double click only increments once (advance timers, expect `LOOP 02` not `LOOP 03`). Ensure tests do not depend on smooth scroll implementation; mock `window.scrollTo = vi.fn()`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- --run src/components/Hero.test.tsx src/components/DeathOverlay.test.tsx src/App.test.tsx`
Expected: FAIL because components do not exist / App is still shell.

- [ ] **Step 3: Implement Hero, DeathOverlay, and App integration**

Build `Hero` with semantic `<section id="top">`, display typography, amber sigil button with `aria-label` "Touch the sigil — return by death" (or visible text plus aria-label matching `/touch the sigil/i`), loop badge, scroll cue, and memory echo. Build `DeathOverlay` with portal-free fixed overlay, `aria-live="assertive"`, rune/hand original SVG. Add CSS for full-screen ink/crimson backdrop, glitch keyframes, reduced-motion media query disabling glitch/transform animations, and hero layout. In `App`, wire hook, reduced motion, overlay, and scroll-to-top checkpoint. Keep the `<h1>` containing `Re:Portfolio` so Task 1 test still passes.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- --run src/components/Hero.test.tsx src/components/DeathOverlay.test.tsx src/App.test.tsx`
Expected: all tests pass; Task 1 smoke test still passes.

- [ ] **Step 5: Commit**

```bash
git add src/components/ src/styles/ src/App.tsx src/App.test.tsx
git commit -m "add hero and return by death interaction"
```

---

### Task 5: Build content sections and checkpoint navigation

**Files:**
- Create: `src/components/CheckpointNav.tsx`, `src/components/About.tsx`, `src/components/Projects.tsx`, `src/components/Skills.tsx`, `src/components/Contact.tsx`
- Create: `src/components/Sections.test.tsx`
- Create: `src/styles/sections.css`
- Modify: `src/App.tsx`, `src/App.test.tsx`

**Interfaces:**
- Consumes: `profile` from Task 2; `Hero` from Task 4.
- Produces:
  - `CheckpointNav`: fixed/sticky navigation with brand link `#top` and anchor links to `#about`, `#projects`, `#skills`, `#contact`, each labeled with section name; `aria-label="Checkpoint navigation"`.
  - `About`: `<section id="about">`, heading "Loop Log", bio, location, and a compact facts list.
  - `Projects`: `<section id="projects">`, heading "Trials", renders 3 `profile.projects` as `<article>` cards; each shows title, summary, tags, and a "View details" toggle that reveals `detail` on click (button `aria-expanded`). If `href` exists, render safe `<a href={project.href} target="_blank" rel="noreferrer noopener">`; otherwise no dead external link.
  - `Skills`: `<section id="skills">`, heading "Authorities", renders `profile.skillGroups` groups with titles and item lists.
  - `Contact`: `<section id="contact">`, heading "Final Checkpoint", email copy button using `navigator.clipboard.writeText(profile.email)` with fallback that still shows feedback; shows "Copied" state after click; renders social links with `target="_blank" rel="noreferrer noopener"`; footer line.
  - `App` composes `CheckpointNav`, `Hero`, `About`, `Projects`, `Skills`, `Contact`, `DeathOverlay`.

- [ ] **Step 1: Write failing section tests**

`Sections.test.tsx`:

```tsx
// render App and assert all headings exist
expect(screen.getByRole('heading', { name: /loop log/i })).toBeInTheDocument();
expect(screen.getByRole('heading', { name: /trials/i })).toBeInTheDocument();
expect(screen.getByRole('heading', { name: /authorities/i })).toBeInTheDocument();
expect(screen.getByRole('heading', { name: /final checkpoint/i })).toBeInTheDocument();
// nav has checkpoint links
expect(screen.getByRole('navigation', { name: /checkpoint navigation/i })).toBeInTheDocument();
for (const id of ['about', 'projects', 'skills', 'contact']) {
  expect(document.querySelector(`a[href="#${id}"]`)).toBeTruthy();
}
// project details toggle works
const toggle = screen.getAllByRole('button', { name: /view details/i })[0];
expect(toggle).toHaveAttribute('aria-expanded', 'false');
await userEvent.click(toggle);
expect(toggle).toHaveAttribute('aria-expanded', 'true');
expect(screen.getByText(profile.projects[0].detail)).toBeInTheDocument();
// social links have safe rel
for (const link of screen.getAllByRole('link', { name: /.+/ })) {
  if (link.getAttribute('target') === '_blank') {
    expect(link.getAttribute('rel')).toContain('noopener');
  }
}
// email copy feedback
Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
await userEvent.click(screen.getByRole('button', { name: /copy email/i }));
expect(await screen.findByText(/copied/i)).toBeInTheDocument();
```

Also assert all 3 placeholder project titles render.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- --run src/components/Sections.test.tsx`
Expected: FAIL because sections/nav are missing.

- [ ] **Step 3: Implement sections and navigation**

Implement components from Interfaces with semantic HTML and accessible names. `CheckpointNav` uses plain anchor links; no client-side router. `Projects` uses local `useState<string | null>` for expanded project id and `useId()` for detail ids/aria-controls. `Contact` copy handler catches clipboard rejection and still sets copied status. Add section layouts, editorial headings, cards with amber/forest borders, hover accents, and mobile stacking in `sections.css`; add `scroll-margin-top` on sections for sticky nav offset. Compose in `App` in order: nav, hero, about, projects, skills, contact, overlay.

- [ ] **Step 4: Run all tests to verify they pass**

Run: `npm test`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/components/ src/styles/sections.css src/App.tsx src/App.test.tsx
git commit -m "add portfolio sections and checkpoint navigation"
```

---

### Task 6: Add motion polish, responsive/a11y pass, and final verification

**Files:**
- Create: `src/components/Reveal.tsx`, `src/components/CursorSigil.tsx`, `src/components/Reveal.test.tsx`
- Modify: `src/App.tsx`, `src/styles/base.css`, `src/styles/hero.css`, `src/styles/sections.css`, `src/styles/overlay.css`
- Create: `src/styles/motion.css`

**Interfaces:**
- Consumes: `usePrefersReducedMotion` from Task 3; all existing components/data.
- Produces:
  - `Reveal({ children, delay?: number, as?: 'div' | 'li' | 'section' }): JSX.Element` wrapping content in a motion element that fades/translates in on view once; when reduced motion is true renders children without transform/animation.
  - `CursorSigil`: pointer-following radial amber glow (desktop fine pointer only via `(hover: hover) and (pointer: fine)`), `aria-hidden`, `pointer-events: none`; hidden under reduced motion and touch devices.
  - Final responsive CSS: 360px mobile and 1440px desktop layouts, no horizontal overflow, min 44px touch targets, focus-visible outlines, `@media (prefers-reduced-motion: reduce)` disabling transforms/animations, `@media (hover: none)` disabling hover-only effects.
  - `App` wraps sections/cards in `Reveal`, includes `CursorSigil`, and preserves all existing behavior.

- [ ] **Step 1: Write failing Reveal/reduced-motion test**

`Reveal.test.tsx`: mock matchMedia to reduced motion `true`; render `<Reveal><p>hello</p></Reveal>`; expect text visible and no element with inline `transform`/`opacity: 0` style. With reduced `false`, expect text eventually visible (mock `IntersectionObserver` to immediately invoke callback with `isIntersecting: true`). Also test `CursorSigil` renders no interactive content and has `aria-hidden="true"` when reduced motion is `false` (mock matchMedia for pointer media queries appropriately).

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/components/Reveal.test.tsx`
Expected: FAIL because components do not exist.

- [ ] **Step 3: Implement motion polish and CSS**

Implement `Reveal` with `motion.div`/`motion.section`/`motion.li` and `whileInView` + `viewport={{ once: true, amount: 0.2 }}` or IntersectionObserver fallback; reduced motion returns plain element. Implement `CursorSigil` with pointermove listener updating CSS variables/transform via ref, rAF-throttled, cleaned up on unmount. Add CSS responsive breakpoints at 720px and 1024px, fluid typography with `clamp()`, max-width container, grid for projects/skills, mobile nav wrapping, focus-visible styles, selection color. Add reduced-motion rules disabling keyframes/transitions/transforms and pointer effects.

- [ ] **Step 4: Run full test suite and production build**

Run: `npm test && npm run build`
Expected: all tests pass; `dist/` builds with no errors.

- [ ] **Step 5: Manual browser check**

Run `npm run dev -- --host 127.0.0.1` and inspect:
- 390×844 and 1440×900: no horizontal scroll, text readable, nav/sections work.
- Sigil click: overlay appears, returns to top, counter increments, third loop shows memory echo; double click does not double count.
- Toggle reduced motion in devtools: transition is minimal and no glitch/transform flash; loop still works.
- Keyboard: Tab reaches sigil/nav/cards/buttons, focus visible, Enter/Space activates sigil and project toggles.
Stop the dev server after checking.

- [ ] **Step 6: Commit**

```bash
git add src/ package.json package-lock.json docs/
git commit -m "add motion polish and responsive accessibility pass"
```
