import { describe, expect, it } from "vitest";
import { isPrivateRoute } from "./analytics";

describe("PostHog private routes", () => {
  it("marks routes with application data as private", () => {
    for (const path of [
      "/aplikuj/ai-product-manager",
      "/app/profil",
      "/app/profil/podglad",
      "/app/aplikacje",
      "/app/aplikacje/a1/wyslano",
      "/app/kandydaci",
      "/app/kandydaci/porownanie",
      "/app/kandydaci/a1",
      "/app/organizacja",
      "/app/settings",
    ])
      expect(isPrivateRoute(path), path).toBe(true);
  });

  it("keeps public pages and job lists capturable", () => {
    for (const path of [
      "/",
      "/oferty",
      "/oferty/ai-product-manager",
      "/firmy/brightlabs",
      "/auth/sign-in",
      "/app",
      "/app/zapisane",
      "/app/oferty",
      "/app/case",
      "/app/profilx",
    ])
      expect(isPrivateRoute(path), path).toBe(false);
  });
});
