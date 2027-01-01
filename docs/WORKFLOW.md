# Website Loop — Complete Guide

> Save this file. It explains the daily idea-to-production workflow for building websites with OpenCode.
>
> Canonical copy: `~/web-loop/docs/WORKFLOW.md`

## What the Website Loop is

A reusable daily workflow for turning an idea — or a generated idea — into a polished, tested, production-deployed website.

The loop is:

```text
Idea → Shape (PRD/design/roadmap) → Approve → Build one slice → Verify → Ship → Repeat
```

The goal is one small, finished improvement per session, not a giant build.

## The master rule

- `~/web-loop` is the **master boilerplate**. Never build a real project inside it.
- Every new website gets its own separate project folder.
- The boilerplate stays clean so it can be copied again for future projects.

## Setup that already exists

### Global OpenCode files

- `~/.config/opencode/AGENTS.md` — global rules that route website work to this loop
- `~/.config/opencode/skills/website-loop/SKILL.md` — full reusable workflow
- `~/.config/opencode/skills/website-loop/scripts/new-site.sh` — clean starter copier
- `~/.config/opencode/commands/start.md` — `/start`
- `~/.config/opencode/commands/daily.md` — `/daily`
- `~/.config/opencode/commands/ship.md` — `/ship`
- `~/.config/opencode/commands/idea.md` — `/idea`
- `~/.config/opencode/commands/usage.md` — `/usage`
- `~/.config/opencode/plugins/usage-guard.js` — automatic low-quota warning + handoff trigger
- `~/.config/opencode/scripts/usage-guard.py` — manual usage report (`python3 ~/.config/opencode/scripts/usage-guard.py`)
- `~/.config/opencode/usage-guard.json` — warning/critical thresholds

### Starter boilerplate

- `~/web-loop` — Vite + React + TypeScript + Vitest starter
- Includes `src/`, `public/`, `tests/`, `docs/`, `AGENTS.md`, and config files
- `docs/` contains templates for `PRD.md`, `DESIGN.md`, `ROADMAP.md`, `PROGRESS.md`, `IDEAS.md`
- `docs/WORKFLOW.md` is this guide

## Starting a new project

### Option A — Recommended: let `/start` copy the starter

Create a new empty folder, open OpenCode there, and run `/start` with your idea:

```bash
mkdir -p ~/projects/my-site
cd ~/projects/my-site
opencode
```

Then:

```text
/start landing page for a study timer with a playful focus mode
```

Because the folder is empty, `/start` copies the starter from `~/web-loop`, runs `npm install`, and starts shaping the idea.

### Option B — Manual copy/paste

1. Copy the contents of `~/web-loop` into a new project folder (avoid copying `node_modules` and `dist` if you want a clean copy).
2. Run `npm install` inside the new project folder.
3. Open OpenCode in that folder.
4. Run `/start <your idea>`.

Do not edit `~/web-loop` itself.

## Commands

| Command | What it does | Commits / pushes? |
|---|---|---|
| `/start <idea>` | Plans a project: creates PRD, design, roadmap, and progress docs. Waits for approval before coding. | No |
| `/start` | No idea yet? Generates three concrete website ideas and asks you to choose one. | No |
| `/daily` | Builds the next small slice from `docs/ROADMAP.md`, adds tests, runs test/build, checks UI, updates docs. | No |
| `/ship` | Final verification, commit, push, optional tag, and deployment check. | Yes |
| `/idea <rough thought>` | Generates three concrete ideas from a rough thought and can save one to `docs/IDEAS.md`. | No |
| `/usage` | Shows today's estimated free-model usage and remaining budget. | No |

## What `/start` creates

### `docs/PRD.md`

- Project name and one-line pitch
- Problem and audience
- Primary outcome / main visitor action
- 3–5 core features
- Non-goals
- Success criteria and constraints
- Stack and deployment target

### `docs/DESIGN.md`

- Visual mood and direction
- Layout and page structure
- Palette and typography direction
- One signature interaction
- Responsive, accessibility, performance, and reduced-motion requirements

### `docs/ROADMAP.md`

- 5–8 small slices, each independently shippable
- Slice 1 should be the smallest useful slice that proves the site is alive

### `docs/PROGRESS.md`

- Current state
- What shipped
- Next slice
- Daily log

### `docs/IDEAS.md`

- Parked ideas so the current project keeps focus

## Session rule — one slice per session

Start a **fresh OpenCode session** for each `/start`, `/daily`, and `/ship` cycle. Do not continue the same chat for the next slice.

- `docs/PROGRESS.md` and `docs/ROADMAP.md` are the memory between sessions.
- Long chats resend the entire conversation on every tool call, which burns tokens quickly.
- A session should focus on one small slice, then stop. Start a new session for the next slice.

## Usage guard and automatic handoff

The free tier on `opencode.ai` has a daily limit that resets around 00:00 UTC (07:00 WIB) and does not expose a remaining-quota API. The `usage-guard` plugin estimates usage from local session tokens (opencode free models only; 9router/paid models are not counted) and automatically adds a system warning before the quota runs out.

- **warn (~70-85% used):** converge on the current slice, skip extra exploration, keep `docs/PROGRESS.md` updated.
- **critical (~85%+ used):** the agent stops coding immediately, writes a handoff to `docs/PROGRESS.md`, and tells you to start a new session.
- Check manually anytime:

```bash
python3 ~/.config/opencode/scripts/usage-guard.py
```

or run `/usage`.

Calibration: thresholds were derived from observed exhaustion days (24–31 Dec 2026) and are stored in `~/.config/opencode/usage-guard.json`. Usage is counted as `input + output + reasoning + 0.1 * cache_read` plus request count. If your limit pattern changes, lower `warnScore`/`criticalScore` a bit in that file.

Handoff written before stopping:

```md
## Handoff — <YYYY-MM-DD HH:MM WIB>
- Slice: <slice name / number>
- Done: <what is complete>
- Not done: <what is still left>
- Files changed: <paths>
- Verification: <last test/build/browser status>
- Next step: <exact next actions, tests, or files>
```

### Resuming an interrupted slice

Files stay on disk even if quota runs out mid-slice. Open a fresh OpenCode session in the **same project folder** (do not copy the starter again) and run:

```text
/daily lanjutkan slice yang sedang setengah jalan. Baca docs/PROGRESS.md, docs/ROADMAP.md, docs/PRD.md, docs/DESIGN.md. Cek git status dan git diff dulu. Jangan reset atau hapus perubahan yang ada. Lanjutkan dari kondisi sekarang sampai slice selesai, lalu test, build, verifikasi, dan update docs.
```

## A normal day

### Day 1 — start a project

```text
/start my website idea
```

Review the PRD, design, and roadmap. Reply:

```text
approved
```

Build the first slice:

```text
/daily
```

Check the result. If it looks good:

```text
/ship
```

### Day 2 — continue the same project

```bash
cd ~/projects/my-site
opencode
```

```text
/daily
```

That picks the next slice from `ROADMAP.md`, builds it, tests it, builds the production bundle, checks the UI, and updates `PROGRESS.md`.

Then ship when ready:

```text
/ship
```

### No idea for a new project?

```text
/idea a small tool for students
```

or:

```text
/start
```

You will get three concrete ideas with name, audience, signature interaction, visual direction, scope, and why it is worth building.

## What `/daily` actually checks

For a UI slice, the workflow expects:

1. Failing test first where practical
2. Minimal implementation
3. Passing tests
4. Passing production build
5. Browser verification of the main interaction at desktop and mobile widths
6. Reduced-motion behavior checked when relevant
7. `docs/PROGRESS.md` updated and roadmap status updated
8. Stop before committing, pushing, or deploying

## What `/ship` actually checks

1. Full test suite passes
2. Production build passes
3. Main flow browser-verified
4. `git status` / `git diff` / untracked files inspected
5. No `.env.local`, secrets, `node_modules`, or build output staged
6. `docs/PROGRESS.md` updated
7. Commit created with a clear message
8. Push to `origin`
9. Deployment checked when configured

Rules:

- Never force-push.
- Never move or rewrite an existing published tag.
- If tests or build fail, stop and report the failure. Do not ship broken code.
- On a feature branch, pushing the branch does not automatically update production; a PR/merge may be needed.

## Habit rules

- **One session = one slice.** Start a fresh OpenCode session for the next `/daily` or `/ship`.
- Default daily session: about **45 minutes**
  - 5 min: choose the idea or next slice
  - 5 min: approve the design/plan
  - 25 min: build
  - 10 min: verify and ship
- One exposed idea per day is enough.
- Park extra ideas in `docs/IDEAS.md` instead of switching projects.
- Prefer a tiny working shipped slice over a giant unfinished build.
- If a request has too many features, split it into slices and build the first one.

## Safety and quality rules

- Never commit `.env.local`, API keys, secrets, or private tokens.
- Only public `VITE_*` values belong in frontend code.
- Treat user input as untrusted: render as text, validate lengths/shapes, never inject raw HTML.
- Prefer static/local fallbacks before adding accounts, databases, or paid services.
- Preserve existing tests, tags, releases, and reduced-motion/accessibility fallbacks.
- Keep dependencies minimal.
- Do not claim something is done until verification actually passes.

## Project structure of the starter

```text
src/
  components/    UI components
  data/          content and configuration
  hooks/         reusable hooks
  lib/           utility helpers and integrations
  styles/        tokens and base styles
  test/          test setup
docs/            PRD, design, roadmap, progress, ideas, workflow guide
public/          static assets
tests/           additional project-level tests
AGENTS.md        project instructions for OpenCode
```

## Useful commands inside a project

```bash
npm run dev      # local development server
npm test         # run tests once
npm run build    # type-check and production build
npm run preview  # preview production build locally
```

## Portfolio notes (snapshot: 2026-12-30)

- Portfolio repo: `/home/dario/web`
- Portfolio workflow docs added:
  - `AGENTS.md`
  - `docs/PRD.md`
  - `docs/DESIGN.md`
  - `docs/ROADMAP.md`
  - `docs/PROGRESS.md`
  - `docs/IDEAS.md`
- Published tags: `v1.0.0` (`71bb333`) and `version2` (`9bc2f18`) — untouched.
- At snapshot time, the portfolio was on local branch `2026-12-30-website-loop-setup` with uncommitted changes:
  - title changed to `Re:Portfolio`
  - navbar orange brand dot removed
  - workflow docs added
- Existing guestbook test posts in Firebase still need manual deletion in Firebase Console; keep Dario's welcome message.
- Never commit `.env.local` or `.superpowers/`.

## Quick cheat sheet

```text
Start new project:
  mkdir -p ~/projects/my-site && cd ~/projects/my-site
  opencode
  /start my idea

No idea:
  /start
  /idea a rough thought

Build next slice (new OpenCode session):
  /daily

Publish when ready (new OpenCode session):
  /ship

Check quota:
  /usage  (or: python3 ~/.config/opencode/scripts/usage-guard.py)

Resume an interrupted slice (new session, same project folder):
  /daily lanjutkan slice yang setengah jalan; baca docs/PROGRESS.md dan cek git diff

One-line mental model:
  /start = plan
  /daily = build one small piece
  /ship  = publish
  /idea  = brainstorm / park ideas
  /usage = check free quota; usage-guard auto-handoffs when low
```
