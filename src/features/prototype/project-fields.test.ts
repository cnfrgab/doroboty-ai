import { describe, expect, it } from "vitest";
import { initialState, transition, type State } from "./model";
import { ratingSummary } from "./project-fields";

const time = "2026-12-20T10:00:00.000Z";
const as = (state: State, id: string) => transition(state, { type: "select_person", id });
const fields = {
  project: "Asystent AI do klasyfikacji reklamacji, 4 miesiące.",
  contribution: "Sam ustaliłem kryteria oceny pilota.",
  change: "",
  extra: "",
};

describe("E9 synthetic scenario", () => {
  it("seeds eight marked applications to one job and keeps synthetic people out of personas", () => {
    const s = initialState();
    const job = s.applications.filter((a) => a.jobId === s.jobs[0].id);
    expect(job).toHaveLength(8);
    expect(job.filter((a) => a.synthetic)).toHaveLength(7);
    expect(job.every((a) => a.projectFields)).toBe(true);
    expect(s.applications.find((a) => a.id === "application-example")?.projectFields?.change).toBe(
      "",
    );
    expect(s.people.filter((p) => p.synthetic)).toHaveLength(7);
    const scores = Object.fromEntries(job.map((a) => [a.id, a.score]));
    expect(scores["e9-application-piotr"]).toBeLessThan(scores["e9-application-julia"]);
  });
});

describe("E9 project fields and recruiter review", () => {
  it("stores optional project fields in drafts and the submitted snapshot", () => {
    const s = as(initialState(), "candidate-anna");
    const base = { jobId: s.jobs[0].id, notes: "", generated: "", answer: "Dość długa odpowiedź." };
    const drafted = transition(s, { type: "draft", ...base, projectFields: fields });
    expect(drafted.drafts.at(-1)?.projectFields?.project).toBe(fields.project);
    const sent = transition(
      drafted,
      { type: "submit", ...base, projectFields: fields, consent: true },
      time,
      "application-anna",
    );
    expect(sent.applications.at(-1)?.projectFields).toEqual(fields);
    expect(() =>
      transition(s, {
        type: "submit",
        ...base,
        projectFields: { ...fields, extra: "x".repeat(301) },
        consent: true,
      }),
    ).toThrow();
  });

  it("lets the owning employer rate, note and decide; invite walks the existing stages", () => {
    let s = as(initialState(), "employer-brightlabs");
    s = transition(s, {
      type: "review",
      applicationId: "e9-application-piotr",
      ratings: { project: 4, contribution: 5, change: 5, extra: 5 },
      note: "Kto zdecydował o wycofaniu?",
    });
    const reviewed = s.applications.find((a) => a.id === "e9-application-piotr")!;
    expect(ratingSummary(reviewed.projectFields, reviewed.review?.ratings).text).toBe(
      "14/15 (19/20)",
    );
    s = transition(
      s,
      {
        type: "decide",
        applicationId: "e9-application-piotr",
        decision: "invite",
        basis: ["rating_sum", "other"],
        basisOther: "Konkretny opis porażki",
      },
      time,
    );
    const invited = s.applications.find((a) => a.id === "e9-application-piotr")!;
    expect(invited.stage).toBe("interview_invited");
    expect(invited.events.map((e) => e.stage)).toEqual([
      "submitted",
      "reviewed",
      "interview_invited",
    ]);
    expect(invited.review).toMatchObject({
      decision: "invite",
      decidedAt: time,
      note: "Kto zdecydował o wycofaniu?",
      basis: ["rating_sum", "other"],
    });
    expect(() =>
      transition(s, { type: "decide", applicationId: "e9-application-piotr", decision: "hold" }),
    ).toThrow("przed zaproszeniem");

    s = transition(s, { type: "decide", applicationId: "e9-application-julia", decision: "hold" });
    expect(s.applications.find((a) => a.id === "e9-application-julia")?.stage).toBe("reviewed");
    s = transition(s, {
      type: "decide",
      applicationId: "e9-application-julia",
      decision: "reject",
    });
    expect(s.applications.find((a) => a.id === "e9-application-julia")?.stage).toBe("rejected");
  });

  it("refuses reviews from candidates, other companies and invalid ratings", () => {
    const review = {
      type: "review" as const,
      applicationId: "e9-application-piotr",
      ratings: { project: 3 },
    };
    expect(() => transition(as(initialState(), "candidate-anna"), review)).toThrow("pracodawcy");
    expect(() => transition(as(initialState(), "employer-northstar"), review)).toThrow(
      "Nie znaleziono",
    );
    expect(() =>
      transition(as(initialState(), "employer-brightlabs"), {
        ...review,
        ratings: { project: 6 },
      }),
    ).toThrow();
  });

  it("sums fields 1–3 with empty or unrated as 0 and adds field 4 only when filled and rated", () => {
    expect(ratingSummary(fields, { project: 4, contribution: 3, change: 5 }).text).toBe("7/15");
    expect(ratingSummary(fields, { project: 4, extra: 5 }).text).toBe("4/15");
    expect(ratingSummary({ ...fields, extra: "Link" }, { project: 2, extra: 3 }).text).toBe(
      "2/15 (5/20)",
    );
    expect(ratingSummary(undefined, undefined).text).toBe("0/15");
  });
});
