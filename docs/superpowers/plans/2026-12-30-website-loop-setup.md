# Website Loop Setup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Install the reusable Website Loop across OpenCode, create the `~/web-loop` starter project, and wire the current portfolio into the workflow.

**Architecture:** A global OpenCode skill holds the full workflow; global commands (`/start`, `/daily`, `/ship`, `/idea`) are short entry points into it. A generic `~/web-loop` React + TypeScript + Vite starter provides the boilerplate and documentation templates. The current portfolio receives project-specific `AGENTS.md` and loop docs without changing its runtime behavior.

**Tech Stack:** OpenCode skills/commands/AGENTS.md, Bash, Vite 8, React 19, TypeScript 7, Vitest 5, Testing Library, Git/GitHub/Vercel workflow.

**Spec:** `docs/superpowers/specs/2026-12-30-website-loop-design.md`

## Global Constraints

- The starter lives at `/home/dario/web-loop` (same parent as `/home/dario/web`).
- No secrets or `.env.local` are committed or copied into the starter.
- Preserve current portfolio behavior, existing tags, and existing tests.
- Global files live under `/home/dario/.config/opencode/`.
- Default package versions should match the working portfolio stack so installs are predictable.
- Do not push or deploy during setup unless the user asks.

## Review Focus

- Running `/start` in an already-used folder must never overwrite existing code.
- Running `new-site.sh` against an existing non-empty target must fail clearly.
- The starter must pass tests and production build from a clean install, not rely on portfolio files or `node_modules`.
- Portfolio documentation additions must not alter browser/runtime behavior or the existing test suite.
- The workflow must not claim production readiness without test, build, and browser verification.

---

### Task 1: Create global OpenCode Website Loop skill, commands, rules, and scaffold script

**Files:**
- Create: `/home/dario/.config/opencode/AGENTS.md`
- Create: `/home/dario/.config/opencode/skills/website-loop/SKILL.md`
- Create: `/home/dario/.config/opencode/skills/website-loop/scripts/new-site.sh`
- Create: `/home/dario/.config/opencode/commands/start.md`
- Create: `/home/dario/.config/opencode/commands/daily.md`
- Create: `/home/dario/.config/opencode/commands/ship.md`
- Create: `/home/dario/.config/opencode/commands/idea.md`

**Interfaces:**
- `new-site.sh <target-dir>` copies `/home/dario/web-loop` excluding `node_modules`, `dist`, `.git`, and logs into an empty/nonexistent target.
- Commands load the `website-loop` skill and pass `$ARGUMENTS`.

- [ ] **Step 1: Write the global rules and skill**
  - concise routing to the skill for website tasks
  - stages: start/idea, shape, plan, daily build, verify, ship, log
  - idea generation rules and habit rules
  - exact paths and fallback if `~/web-loop` is missing.

- [ ] **Step 2: Write the four command files**
  - `/start`: create/scaffold project, generate ideas if arguments are empty, write PRD/DESIGN and ask approval before code.
  - `/daily`: read project docs, implement one next slice, test/build/browser-verify, update `PROGRESS.md`, do not push.
  - `/ship`: verify, inspect git, update docs, commit/push/tag if requested, verify deployment.
  - `/idea`: generate three concrete ideas and optionally save selected idea to `docs/IDEAS.md`.

- [ ] **Step 3: Write the scaffold script**
  - create it under the skill's `scripts/` directory and make it executable
  - reject non-empty existing targets with a clear message
  - use `rsync` or equivalent to copy the starter cleanly.

- [ ] **Step 4: Validate paths and script syntax**
  - Run `bash -n` on the script.
  - Verify all files exist at the exact global paths.
  - Verify script rejects a non-empty target and succeeds on a fresh temp target once Task 2 is complete.

---

### Task 2: Build `/home/dario/web-loop` starter project

**Files:**
- Create: `package.json`, `package-lock.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `.gitignore`, `README.md`, `AGENTS.md`
- Create: `src/main.tsx`, `src/App.tsx`, `src/App.test.tsx`, `src/test/setup.ts`
- Create: `src/components/SiteHeader.tsx`
- Create: `src/data/site.ts`
- Create: `src/hooks/useDocumentTitle.ts`
- Create: `src/lib/env.ts`
- Create: `src/styles/tokens.css`, `src/styles/base.css`
- Create: `public/.gitkeep`, `tests/.gitkeep`
- Create: `docs/PRD.md`, `docs/DESIGN.md`, `docs/ROADMAP.md`, `docs/PROGRESS.md`, `docs/IDEAS.md`

**Interfaces:**
- Starter app renders a generic `Website Loop` heading and says it is ready for the first idea.
- `npm run dev`, `npm test`, `npm run build`, `npm run preview` work from the starter folder.
- Docs templates have clear placeholders for each new project.

- [ ] **Step 1: Write the failing starter test**
  - `src/App.test.tsx` asserts the starter heading and first-step copy render.

- [ ] **Step 2: Create config and install dependencies**
  - mirror current working Vite/React/TS/Vitest versions
  - install with `npm install`.

- [ ] **Step 3: Implement the minimal starter app**
  - simple accessible semantic page, token-based CSS, document title hook, placeholder data module, env guard helper.
  - keep the design clean but neutral enough to replace per project.

- [ ] **Step 4: Create project docs templates**
  - PRD: idea, audience, outcome, non-goals, success, constraints.
  - DESIGN: visual direction, layout, tokens, signature interaction, accessibility, performance.
  - ROADMAP: small slices table with status.
  - PROGRESS: shipped, changed, next, daily log.
  - IDEAS: idea bank with status.
  - `AGENTS.md`: commands, structure, verification, safety rules.

- [ ] **Step 5: Verify starter**
  - Run `npm test`, `npm run build` in `/home/dario/web-loop`; both must pass.

---

### Task 3: Wire current portfolio into the loop

**Files:**
- Create: `/home/dario/web/AGENTS.md`
- Create: `/home/dario/web/docs/PRD.md`
- Create: `/home/dario/web/docs/DESIGN.md`
- Create: `/home/dario/web/docs/ROADMAP.md`
- Create: `/home/dario/web/docs/PROGRESS.md`
- Create: `/home/dario/web/docs/IDEAS.md`

- [ ] **Step 1: Write portfolio-specific `AGENTS.md`**
  - project commands, stack, structure, verification expectations, “don’t touch v1.0.0/version2 tags without permission”, secret/env rules.

- [ ] **Step 2: Write project loop docs**
  - summarize current portfolio intent, architecture, backlog, latest shipped version2 state, and parked ideas.

- [ ] **Step 3: Verify existing portfolio unchanged**
  - Run `npm test` and `npm run build` in `/home/dario/web`; all 80 tests and build must pass.

---

### Task 4: End-to-end smoke verification and handoff

- [ ] **Step 1: Smoke-test scaffold script**
  - run `new-site.sh /tmp/opencode/web-loop-smoke`
  - confirm copied files, no `node_modules`, no `.git`, no env secrets.
  - confirm rejecting a non-empty target.

- [ ] **Step 2: Smoke-test copied starter**
  - run `npm install`, `npm test`, `npm run build` in the smoke project or verify from starter directly.
  - remove smoke directory afterward.

- [ ] **Step 3: Final summary**
  - list created global commands and starter path.
  - give exact first prompt for a user with an idea and without an idea.
  - report verification results and note uncommitted current-portfolio changes.
