# PostHog analytics

## Intent and acceptance

Connect the deployed prototype to a PostHog EU project so activity can be observed (questlog task). The PostHog wizard opened PR #2 with posthog-js, `@posthog/react`, eight custom events, persona identification, error and log capture. This change reviews and completes it.

Acceptance:

- PostHog loads only when `VITE_PUBLIC_POSTHOG_PROJECT_TOKEN` is set; local checks and CI without the token send nothing.
- Pageviews are counted for every hash route change, not only the first load (HashRouter keeps `pathname` at `/`).
- Autocapture stays on, but skips routes where people type or read application data: `/aplikuj/*`, `/app/profil*`, `/app/aplikacje*`, `/app/kandydaci*`, `/app/organizacja`, `/app/settings`. The same `ph-no-capture` class keeps those areas out of session replay.
- Identification sends only the synthetic persona id and role, no names or free text.
- FEATURES.md (SYS-03, OPS-11, limits) describes the actual behavior.
- Netlify needs `VITE_PUBLIC_POSTHOG_PROJECT_TOKEN` and `VITE_PUBLIC_POSTHOG_HOST=https://eu.i.posthog.com`; a rebuild is required after setting them.

## Changes on top of the wizard

- `src/main.tsx`: `capture_pageview: { path: true, hash: true }`. Verified in posthog-js 1.467.3 that `'history_change'` compares `pathname` only.
- `src/features/prototype/analytics.ts` (+ unit test): private route list and `ph-no-capture` class, applied by `Shell` to the routed content.
- `src/features/prototype/shell.tsx`: `identify(personId, { role })` without `name`.
- FEATURES.md updated.

## Validation

`./scripts/verify` stopped at the design-kit example check because this machine has Node 26 and that check requires Node 24; the kit is unchanged and its 67-file integrity check passed. The remaining gate steps passed individually: prettier, lint, types, 34 unit tests (7 files), packet (120 journeys), build and 38 Chromium journeys. CI on the PR runs the full gate under Node 24. The private-route class is covered by unit tests; it was not checked against a live PostHog session. Event delivery (Pageview and Autocapture in Activity → Live) must be checked on the production URL after the Netlify variables are set; local checks do not prove it.
