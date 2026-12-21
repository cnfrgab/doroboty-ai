# Production readiness repair package 1–4

Slug: `production-readiness-fixes`
Created: 2026-12-21

## Goal

Close the agent-fixable findings from the first production-readiness audit (`docs/production-readiness.html`) before publishing the static build on a public address (static hosting, most likely Netlify).

## Context

Audit on branch `prototyp-e9`, Windows 11 checkout with `core.autocrlf=true`. Scope confirmed by the project owner: public address for course participants and invited reviewers, fictional data only, static hosting only. Playwright Chromium was installed with the owner's explicit approval (no `--with-deps`).

## Plan

- [x] Record intent and acceptance criteria
- [x] 1. Windows gate: add `.gitattributes` forcing LF for text, explicit binary types; refresh clean working files only (preserve local `TODO.md` change)
- [x] 2. Dependencies: `npm audit fix` without `--force`; keep declared ranges
- [x] 3. Publishing rule and post-publish smoke list in `docs/PARTICIPANT_GUIDE.md`
- [x] 4. Unexpected render error screen instead of a blank page
- [x] Run `./scripts/verify`, review the diff, re-run the readiness audit

## Acceptance Criteria

- [ ] `./scripts/verify` passes on this Windows checkout — partial, see results
- [x] `npm audit` reports no critical/high findings; production dependencies remain at 0
- [x] Guide states: publish only `dist/`; never expose `npm run dev`, `npm start` or `vite preview`; lists post-publish checks
- [x] A render error shows a Polish recovery screen (heading, explanation, reload, return home, download of the raw local save when present); no private free text is logged; covered by a browser regression
- [x] FEATURES.md updated for the error screen (SYS-12)

## Files / Areas

- `.gitattributes`, `package-lock.json`, `docs/PARTICIPANT_GUIDE.md`
- `src/features/prototype/error-boundary.tsx`, `src/features/prototype/app.tsx`, `tests/e2e/prototype.spec.ts`, `FEATURES.md`

## Design system notes (fix 4)

No Poster People reference screen exists for a crash/recovery state (README: loading/error patterns are not established by the reference). Host composition only: reuse the `NotFound` structure (`prototype-section`, H1 in the existing type role) with the outlined `prototype-panel` surface and existing `Button` variants. No new font, color or card family. The screen renders outside `Shell`, router and store, because any of them may be the failing part.

## Risks

- Line-ending refresh must not discard uncommitted work.
- `npm audit fix` may move transitive dev packages; the full gate re-runs afterwards.

## Results (2026-12-21, Windows 11, Node 26.15.0, Playwright Chromium 1243)

- `.gitattributes` (`* text=auto eol=lf`, binary types) added; clean tracked files re-checked out with LF (0 files with CRLF afterwards). `TODO.md` left untouched: its only difference from HEAD was line endings.
- `.prettierignore`: added `docs/tasks/e9-makiety.html` (committed unformatted in f96905f; formatting would rewrite ~2,800 lines of the mockup) and the generated `docs/production-readiness.html`.
- `npm audit fix` (no `--force`, `package.json` unchanged): 13 dev findings → 0; Vite 7.3.7 → 7.3.8; all resolved URLs on registry.npmjs.org. npm reported that esbuild's postinstall is not covered by `allowScripts`; build and tests pass regardless.
- Guide: "Publish on a public address" section with the publishing rule, 9 post-publish checks and rollback/fallback. Netlify navigation is given as an example and must be checked in the real account.
- Error screen: `AppErrorBoundary` wraps the provider and router. Checked at 1280/390/320px in the browser: Geist Serif 400 H1 (52px desktop, 38px mobile) focused on render, r24 panel with one inset ink contour, existing Button variants, no overflow. New browser journey passes.

Commands:

| Command                                                                                        | Result                                                                                                                          |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `./scripts/verify`                                                                             | Exit 1 at `design-system:check`: kit hashes OK (67 files), then the kit requires exactly Node 24; this machine has Node 26.15.0 |
| `npm run format:check`                                                                         | Pass                                                                                                                            |
| `npm run lint`, `npm run typecheck`, `npm test` (32), `npm run verify:packet`, `npm run build` | Pass                                                                                                                            |
| `npm run test:e2e`                                                                             | First run 33/36: 3 failures predated this task (E9 f96905f). After the owner's decision (below): 36/36 pass                     |

## Follow-up decisions (owner, 2026-12-21)

- Full `./scripts/verify` runs only in CI (Node 24). This machine must stay on Node 26.15; the kit's Node 24 requirement is not changed (immutable kit). Locally, run the gate steps individually.
- E9 behavior is intended: every draft, including a legacy one, shows the four optional project fields; "Projekt" is the first tab of a record with project fields. Three browser journeys were updated to these expectations (field count, empty project fields saved with a legacy draft while legacy notes/proposal are preserved, keyboard order answer → four project fields → consent → send → save draft, Home → "Projekt" then ArrowRight → "Odpowiedź"). No product code changed; FEATURES.md reviewed, no update needed.

## Follow-up: multi-tab overwrite warning (owner decision, 2026-12-21)

- Decision: warn instead of accepting the risk. Remote error registration: risk accepted by the owner (no reporting service).
- `store.tsx` listens to the browser `storage` event for the scenario key. When another tab or window saves, this tab sets the existing `blocked` flag (no further saves) and shows `OTHER_TAB_ISSUE` through the existing `Notice` banner with the "Ustawienia danych" link. Reload or an explicit import/reset resumes saving.
- Design system: no new component or style; reuses the host `Notice` recipe already used for storage failures.
- New browser journey: "a save from another tab stops this tab from overwriting it until reload". FEATURES.md SYS-09, docs/architecture.md and the participant guide updated.

## Owner confirmations (2026-12-21)

- Historical test passwords (removed Supabase tests and scripts) are not used for any real account.
- Problems are reported in the AIPH3 course chat; the guide has a "Report a problem" section.
- Outage impact stays low.

## Handoff Notes

- Open: CI result on Node 24 after push.
- Nothing committed or pushed; CI has not run on these changes.
