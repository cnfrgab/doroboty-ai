# Participant guide

## Start

Use the prepared baseline package and Node.js 24 with npm.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3001. If Node or registry access is blocked by your organization, ask your instructor/IT rather than bypassing the policy.

## Try a complete flow

1. Choose Anna Kowalska and browse offers.
2. Save an offer, edit the profile and submit an approved application. Source notes and the editable proposal are separate.
3. Choose Karolina Wiśniewska for BrightLabs and review its candidates.
4. Record review, invitation, conversation and the next decision.
5. Return to Anna and inspect the application history.

Karolina and Tomasz see their respective companies in the interface; this is role simulation. All data is local and synthetic. CVs are prepared text examples, not real uploads. AI proposals and scores simulate the scenario.

## Save, share and recover

Changes survive reload in this browser. Settings can export a JSON file, import a scenario or reset to fixtures. Import/reset asks before replacing state. If a save is incompatible, download the original before resetting. Storage failure is shown explicitly; export before closing the tab. Use one editing tab at a time. If another tab saves changes, the current tab stops saving and asks you to reload or export.

A URL shares the interface, not your local changes. To transfer a scenario, share the exported file and import it in the other browser. Exports include all personas, applications and notes; never enter real personal data.

## Static build

Run npm run build. Serve dist/ through any static HTTP host. No provider account is needed for local development. Do not open index.html via file://; ES modules need HTTP. Hash links work without route rewrite configuration.

## Publish on a public address

Publish only the static output: run `npm run build` from a known commit and deploy the contents of `dist/` to a static host (for example Netlify). Never expose `npm run dev`, `npm start` or `vite preview` on a public address: these are local development servers, not production web servers. The site stores data only in each visitor's browser; keep all data fictional.

Right after each publication, check the public address in a private browser window (about 5 minutes):

1. The address opens over https without browser warnings.
2. The home page and the offer list load, including company logos.
3. A copied deep link (for example an offer under `/#/oferty/...`) opened in a new tab shows the same page.
4. As Anna Kowalska, save a draft and submit an application to "AI Product Manager".
5. As Karolina Wiśniewska, open the candidate, record a decision and (on the E9 branch) compare 2–3 candidates.
6. Reload: the scenario is still there.
7. Settings → export downloads a JSON file.
8. The browser console (F12) shows no errors and the Network tab shows no requests to other hosts.
9. A narrow window or a phone shows readable pages without horizontal scrolling.

If a check fails, restore the previous deployment in the hosting panel (Netlify: Versions or Deploys → previous production deploy → Publish deploy; this switches in about a minute without a new build) and report the failed step to the project owner in the AIPH3 course chat. As a fallback, participants can run the prototype locally with `npm run dev` and import their exported scenario.

### Hosting credits (Netlify free plan)

The free plan has a hard monthly credit limit (300 credits). When it is used up, Netlify pauses every site of the team and visitors see "Site not available" until the next billing period. Traffic for a small course costs little (about 20 credits per GB); each production deploy costs 15 credits, while deploy previews of pull requests are free.

- Do not push to the production branch during the course; test changes in a pull request preview and publish before or after the sessions.
- Before the course, check the remaining credits and keep at least 60 in reserve.
- To roll back, publish an existing earlier production deploy instead of starting a new build or "Redeploy".

## Report a problem

If the published prototype does not open or a flow fails during the course, write in the AIPH3 course chat: the address, what you did, what you saw, and your browser. The project owner responds there. Do not paste exported scenario files or personal data into the chat.

## Verification

Run ./scripts/verify or npm run check. Browser tests require provisioned Playwright Chromium; a missing test browser does not prevent npm run dev. Do not let an agent install system dependencies automatically.
