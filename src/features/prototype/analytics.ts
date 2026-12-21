// Routes where people type or read application data (profiles, applications, CVs,
// recruiter notes, scorecards, candidate comparison and scenario export/import).
// PostHog autocapture and session replay skip everything inside an element with
// the `ph-no-capture` class, so the shell adds it to these routes' content.
const privateRoutePrefixes = [
  "/aplikuj/",
  "/app/profil",
  "/app/aplikacje",
  "/app/kandydaci",
  "/app/organizacja",
  "/app/settings",
];

export const NO_CAPTURE_CLASS = "ph-no-capture";

export function isPrivateRoute(pathname: string) {
  return privateRoutePrefixes.some(
    (prefix) =>
      pathname === prefix || pathname.startsWith(prefix.endsWith("/") ? prefix : `${prefix}/`),
  );
}
