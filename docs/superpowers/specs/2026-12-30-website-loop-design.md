# Website Loop Design

**Date:** 2026-12-30
**Status:** Approved
**Owner:** Dario

## Intent

Create a reusable daily workflow for turning an idea (or a generated idea) into a small, polished, production-deployed website using OpenCode. The workflow should reduce setup friction, preserve code ownership, and build a repeatable habit of shipping one small slice per session.

## Goals

- One simple daily loop: idea → shape → build one slice → verify → ship → log next step.
- Works with an idea from the user or generates ideas when the user has none.
- Reusable across future website projects without editing the portfolio repo.
- Uses local, inspectable files and Git; no mandatory hosted AI builder lock-in.
- Ships to production through GitHub and Vercel.
- Keeps the current portfolio working and includes its own workflow docs.

## Non-goals

- No paid-tool requirement or vendor lock-in.
- No automatic publishing without a user-triggered `/ship` or explicit request.
- No secrets in committed files.
- No giant waterfall spec process; each session should remain small enough to finish.

## Chosen Approach

Build the loop around **OpenCode local skills, commands, global instructions, and a reusable Vite + React + TypeScript starter** at `~/web-loop`.

Alternatives considered:

1. **Figma Make / v0 / Bolt / Replit / Lovable hosted builders** — fast for prototypes and all-in-one deployment, but less durable for long-term code ownership, custom local testing, and reusable local rules.
2. **Project-only docs and prompts in the current portfolio** — simple, but requires copy/paste into every new project and does not create a reusable habit system.
3. **OpenCode local loop + starter template** — chosen. Uses existing OpenCode and Superpowers setup, supports custom skills/commands, tests, Git, and deployment while keeping a simple command surface.

## Workflow

1. `/start <idea>` or `/start` — start a project or propose three ideas if no idea is supplied.
2. **Shape** — create/update `docs/PRD.md` and `docs/DESIGN.md`, ask at most three decisive questions, get approval before implementing.
3. **Plan** — maintain `docs/ROADMAP.md` with 5–8 small shippable slices.
4. `/daily` — pick the next smallest valuable slice, implement, test, build, browser-verify, and update `docs/PROGRESS.md`; do not ship unless asked.
5. `/ship` — run tests/build/browser checks, inspect Git state, update docs, commit, push, and verify the Vercel deployment when configured.
6. `/idea <rough thought>` — generate three concrete ideas and optionally save the selected one to `docs/IDEAS.md`.

## Daily Habit Rules

- One session should produce one small, shippable improvement.
- Park new ideas in `docs/IDEAS.md` instead of switching projects mid-slice.
- Never commit secrets or `.env.local`.
- Do not claim a change is complete until verification commands pass.
- Keep current portfolio behavior and existing tests intact.

## Files and Responsibilities

### Global OpenCode setup

- `~/.config/opencode/AGENTS.md` — short global rules that route website requests to the `website-loop` skill.
- `~/.config/opencode/skills/website-loop/SKILL.md` — complete reusable workflow and decision rules.
- `~/.config/opencode/skills/website-loop/scripts/new-site.sh` — copy `~/web-loop` into a new empty project directory.
- `~/.config/opencode/commands/start.md` — `/start` entry point.
- `~/.config/opencode/commands/daily.md` — `/daily` entry point.
- `~/.config/opencode/commands/ship.md` — `/ship` entry point.
- `~/.config/opencode/commands/idea.md` — `/idea` entry point.

### Starter project

`~/web-loop` mirrors the high-level hierarchy of `/home/dario/web`:

- `package.json`, `index.html`, Vite/TS config, `.gitignore`, `README.md`, `AGENTS.md`
- `src/` with `App.tsx`, `main.tsx`, `components/`, `data/`, `hooks/`, `lib/`, `styles/`, `test/`
- `public/` placeholder directory
- `docs/PRD.md`, `DESIGN.md`, `ROADMAP.md`, `PROGRESS.md`, `IDEAS.md`
- `tests/` directory for future project-level tests

The starter is a clean, generic Vite + React + TypeScript + Vitest app; it contains no portfolio-specific content.

### Current portfolio integration

- Add `AGENTS.md` at `/home/dario/web/AGENTS.md`.
- Add `docs/PRD.md`, `docs/DESIGN.md`, `docs/ROADMAP.md`, `docs/PROGRESS.md`, `docs/IDEAS.md` describing the current portfolio and future loop.

## Success Criteria

- `~/web-loop` installs, tests, and builds successfully.
- Running the starter script copies a clean project into an empty directory.
- Global skill and commands are discoverable at the documented paths.
- Current portfolio tests and production build still pass.
- Documentation clearly explains how to start with an idea, start without one, build daily, and ship.
