# E9 prototype: project fields (I6) and recruiter rating 1–5 (I7, partial)

Branch: `prototyp-e9`. Source specification (read-only, outside this repo): Supersprint vault, `experiments/e9/specyfikacja-e9.md`, sections 1–5. Team-evaluated prototype on synthetic data; no live user sessions. I9 (question to the candidate before inviting) is out of scope.

## Intent

Let a recruiter compare 2–3 candidates on the same four project fields, rate them 1–5 with a written scale, note interview questions and record a decision with its basis. The candidate application form gains four optional fields.

## Chosen screen variants (mockups: `docs/tasks/e9-makiety.html`)

- Candidate form: **A** — a "Twój projekt" section below the existing answer, four stacked optional fields with hints and a 0/300 counter.
- Single application (employer): **C** — a "Projekt" tab in the record sheet (read only) plus a scorecard beside it: ratings, sum next to Match Score, interview note, decision basis and Zaproś / Odłóż / Odrzuć.
- Comparison: **B** — a summary strip of the selected candidates (Match Score, sum, rating progress), one question at a time with all answers side by side and 1–5 rating buttons, then one decision panel per candidate.

## Acceptance criteria

1. The application form shows the four fields with the exact Polish labels and hints from spec section 1, all optional, each limited to 300 characters with a visible counter. Values survive drafts and are stored in the submitted snapshot.
2. The employer candidate list lets the recruiter select 2–3 applications for one job ("Porównaj") and open "Porównaj wybranych". Applications for another job and a fourth selection are disabled.
3. The comparison screen shows Match Score, stage, category and the rating sum as `12/15` or `12/15 (15/20)`; empty fields 1–3 show "brak" and count as 0; empty field 4 shows "—" and is not counted. Ratings 1–5 show the spec section 4 descriptions (field 4 has its own scale). Candidates can be removed and added without returning to the list.
4. Each candidate has the note "O co zapytam na rozmowie", the multi-select basis from spec section 5 (Match Score, suma moich ocen, treść pola 1–4, zwykła odpowiedź albo profil, inny powód with free text) and Zaproś / Odłóż / Odrzuć. Zaproś moves the application to "Zaproszenie na rozmowę" through the existing stages, Odrzuć closes it, Odłóż marks it as reviewed. No button asks the candidate anything.
5. The single application view shows the same fields, ratings and decision (variant C) and keeps the existing stage flow after the decision.
6. 8 synthetic applications to "AI Product Manager" (BrightLabs), each marked `synthetic: true`, include: a lower Match Score with more concrete fields, an empty field, a failure/withdrawal story and a valuable field 4. Marek Nowak's existing application gets fields too. Synthetic candidates are not offered in the person picker.
7. Existing saves and imports remain valid (all new fields optional, version 1 unchanged). Visual style reuses the app's Poster People host recipes; no new font, color or card family.
8. `./scripts/verify` passes or actual failures are reported; desktop/mobile and keyboard checks done in the browser.

## Data

`src/features/prototype/data/e9-synthetic.json`: `people` (7 synthetic candidates), `applications` (7 records in the app's application format) and `existingApplicationFields` (fields added to `application-example`). Loaded by `initialState()`. A browser with an older saved scenario sees them only after Settings → reset.

## Out of scope / deviations

- I9 question button and candidate reply screen.
- Measurement logging (time to decision, Match Score order agreement) — spec section 5 moves measures to the post-rollout stage. Only the decision, its basis and timestamp are stored.
- Ratings use 1–5 buttons with descriptions (tooltip and visible text) in the comparison, and selects in the single-application scorecard, instead of one dropdown everywhere.

## Evidence

2026-12-20, Windows checkout with `core.autocrlf=true` (working copy CRLF):

- Passed: `npm run lint`, `npm run typecheck`, `npm test` (6 files, 32 tests, including `project-fields.test.ts`), `npm run build`, `prettier --check` on every changed/new file.
- Not passed for an environment reason, unrelated to this change: `prettier --check .` (124 untouched files flagged for CRLF), `npm run design-system:check` (kit hash of untouched `.nvmrc` differs under CRLF), `npm run verify:packet` (byte comparison of untouched `baseline.csv` with CRLF). `docs/design-system` has no changes.
- Not run: `npm run test:e2e` — Playwright Chromium is not provisioned on this machine (`chrome-headless-shell.exe` missing); not installed automatically per AGENTS.md. The new E9 journey and the adapted legacy-flow journey in `tests/e2e/prototype.spec.ts` are therefore unexecuted.
- Manual browser checks (Vite dev, in-app browser): Anna applies with field 1 filled → stored in the snapshot; Karolina sees 8 + 1 applications, selection limit 3 and same-job rule, comparison with rating buttons, "brak", sum `14/15 (19/20)`-style output, invite/hold decisions persisted; single application scorecard with select, `0/15 (5/20)` with field 4 only; synthetic candidates absent from the person picker. 390px mobile: comparison and record without horizontal overflow. Keyboard: tabs and rating buttons are native buttons; not exhaustively tested with a screen reader.
