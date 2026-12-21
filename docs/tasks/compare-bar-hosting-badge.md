# Keep the compare bar above the Netlify badge

## Intent

On the public Netlify deployment (free plan) the host injects a fixed "Powered by Netlify" badge
(iframe, 197×64 px, bottom-right, maximum z-index). It covered most of the sticky
"Porównaj wybranych" button at 1024 px and 390 px; a click on the covered part opened Netlify
marketing instead of the comparison. The badge cannot be disabled on the free plan.

## Change

- `src/app/e9.css`: when the page contains the badge iframe, the sticky `.compare-bar` sits
  88 px above the viewport bottom instead of 16 px. Without the badge (local, tests, other hosts)
  nothing changes.
- No new component, colour, type or radius; the existing Poster People compare bar keeps its
  anatomy. Only its sticky offset changes in the hosted case.

## Acceptance criteria

- With a simulated badge, "Porównaj wybranych" is fully visible and receives the click at
  1280, 390 and 320 px.
- Without the badge the bar keeps `bottom: 16px`.
- No horizontal overflow; existing comparison journey still passes.

## Risks

The rule depends on the badge's iframe title. If Netlify renames it, the overlap returns but
nothing breaks; the post-publish smoke list catches it.
