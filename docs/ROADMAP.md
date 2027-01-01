# Roadmap — Re:Portfolio

Each slice should be small enough to implement, verify, and ship in one focused session.

| # | Slice | User value | Status |
|---|-------|------------|--------|
| 1 | Ship pending browser title (`Re:Portfolio`) and navbar brand-dot cleanup | Cleaner, more personal header identity | shipped |
| 2 | Review `src/data/profile.ts` content for freshness and clarity | Recruiters see accurate current work and links | in progress |
| 3 | Add an automated browser smoke check for theme toggle, loop checkpoint, and guestbook | Catch regressions in key interactions | planned |
| 4 | Accessibility and keyboard-focus audit across sections | More visitors can use the site comfortably | planned |
| 5 | Image/font loading and Lighthouse performance pass | Faster first load on mobile | planned |
| 6 | Evaluate guestbook moderation/spam protection options | Keeps the shared board useful as traffic grows | planned |

Status values: `planned`, `in progress`, `shipped`, `parked`.

## Notes

- New ideas go to `docs/IDEAS.md`; do not interrupt the current slice.
- Never rewrite published tags `v1.0.0` or `version2`.
- Shared Firebase rules changes require updating `firebase.rules.json` and publishing them manually in Firebase Console.
