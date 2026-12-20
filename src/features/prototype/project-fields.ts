// E9 prototype (I6 + partial I7): four optional project fields and a manual 1–5 rating key.
// Polish copy follows the E9 specification sections 1, 4 and 5.

export const projectFieldKeys = ["project", "contribution", "change", "extra"] as const;
export type ProjectFieldKey = (typeof projectFieldKeys)[number];
export type ProjectFields = Record<ProjectFieldKey, string>;
export type Ratings = Partial<Record<ProjectFieldKey, number>>;
export const PROJECT_FIELD_MAX = 300;
/** Fields 1–3 always count towards the sum; field 4 only when the recruiter rates it. */
export const coreFieldKeys = ["project", "contribution", "change"] as const;

export const projectFieldsIntro =
  "Rekruter zobaczy te odpowiedzi obok innych kandydatów. Liczą się konkrety, nie styl.";

export const projectFieldCopy: Record<
  ProjectFieldKey,
  { number: number; short: string; label: string; hint: string }
> = {
  project: {
    number: 1,
    short: "Projekt",
    label: "O jakim projekcie chcesz opowiedzieć?",
    hint: "To może być projekt, który okazał się sukcesem, albo taki, który nie do końca się udał. Napisz, czego dotyczył, dla kogo był robiony i ile mniej więcej trwał.",
  },
  contribution: {
    number: 2,
    short: "Twój wkład",
    label: "Co zrobiłeś(-aś) sam(a)? Co zrobiły inne osoby?",
    hint: "Np. jedna decyzja, którą podjąłeś(-aś), i dlaczego.",
  },
  change: {
    number: 3,
    short: "Co się zmieniło",
    label: "Co zmieniło się w pracy użytkowników? Skąd to wiesz?",
    hint: "Brak efektu albo wycofanie się z pomysłu to też dobra odpowiedź. Napisz, po czym to poznałeś(-aś).",
  },
  extra: {
    number: 4,
    short: "Uzupełnienie",
    label: "Chcesz coś dodać?",
    hint: "Wszystko, co pomoże zrozumieć Twój przykład, np. link do materiału albo to, czego nie możesz pokazać i dlaczego.",
  },
};

export const ratingValues = [1, 2, 3, 4, 5] as const;
export const coreRatingDescriptions: Record<number, string> = {
  1: "Ogólnik, pasuje do każdego kandydata",
  2: "Coś konkretnego, ale nie wiadomo, co zrobił sam",
  3: "Konkret: wiadomo, co zrobił sam albo co się zmieniło",
  4: "Konkret i choć częściowo wiadomo, skąd to wie",
  5: "Konkret, własny wkład i sposób sprawdzenia, także gdy wynik to porażka lub wycofanie",
};
export const extraRatingDescriptions: Record<number, string> = {
  1: "Powtarza to, co już jest w polach 1–3",
  2: "Między 1 a 3",
  3: "Dodaje kontekst, np. wyjaśnia, czego nie może pokazać",
  4: "Między 3 a 5",
  5: "Dodaje coś, co zmienia obraz kandydata, np. link do materiału albo nową istotną informację",
};
/** Short labels for compact selects; the full description is shown next to the control. */
const coreRatingShort: Record<number, string> = {
  1: "Ogólnik",
  2: "Konkret, bez własnego wkładu",
  3: "Konkret",
  4: "Konkret i skąd to wie",
  5: "Konkret, wkład i sprawdzenie",
};
const extraRatingShort: Record<number, string> = {
  1: "Powtarza pola 1–3",
  2: "Między 1 a 3",
  3: "Dodaje kontekst",
  4: "Między 3 a 5",
  5: "Zmienia obraz kandydata",
};
export function ratingShortLabel(key: ProjectFieldKey, value: number) {
  return (key === "extra" ? extraRatingShort : coreRatingShort)[value] ?? "";
}
export function ratingDescription(key: ProjectFieldKey, value: number) {
  return (key === "extra" ? extraRatingDescriptions : coreRatingDescriptions)[value] ?? "";
}

export const basisKeys = [
  "match_score",
  "rating_sum",
  "field_project",
  "field_contribution",
  "field_change",
  "field_extra",
  "answer_profile",
  "other",
] as const;
export type BasisKey = (typeof basisKeys)[number];
export const basisLabels: Record<BasisKey, string> = {
  match_score: "Match Score",
  rating_sum: "Suma moich ocen",
  field_project: "Treść pola 1. Projekt",
  field_contribution: "Treść pola 2. Twój wkład",
  field_change: "Treść pola 3. Co się zmieniło",
  field_extra: "Treść pola 4. Uzupełnienie",
  answer_profile: "Zwykła odpowiedź albo profil kandydata",
  other: "Inny powód",
};

export const decisionKeys = ["invite", "hold", "reject"] as const;
export type Decision = (typeof decisionKeys)[number];
export const decisionLabels: Record<Decision, string> = {
  invite: "Zaproś",
  hold: "Odłóż",
  reject: "Odrzuć",
};
export const decisionResultLabels: Record<Decision, string> = {
  invite: "Zaproszono na rozmowę",
  hold: "Odłożono",
  reject: "Odrzucono",
};

export const emptyProjectFields = (): ProjectFields => ({
  project: "",
  contribution: "",
  change: "",
  extra: "",
});

/** Sum of ratings: empty or unrated fields 1–3 count as 0; field 4 only when filled and rated. */
export function ratingSummary(fields: ProjectFields | undefined, ratings: Ratings | undefined) {
  const f = fields ?? emptyProjectFields();
  const r = ratings ?? {};
  const base = coreFieldKeys.reduce((sum, key) => sum + (f[key].trim() ? (r[key] ?? 0) : 0), 0);
  const extra = f.extra.trim() && r.extra ? r.extra : null;
  const withExtra = extra === null ? null : base + extra;
  return {
    base,
    withExtra,
    text: withExtra === null ? `${base}/15` : `${base}/15 (${withExtra}/20)`,
  };
}

/** Which fields can still be rated (non-empty) and which already are. */
export function ratingProgress(fields: ProjectFields | undefined, ratings: Ratings | undefined) {
  const f = fields ?? emptyProjectFields();
  return projectFieldKeys.map((key) => ({
    key,
    empty: !f[key].trim(),
    rated: Boolean(f[key].trim() && ratings?.[key]),
  }));
}
