import { useId, useState } from "react";
import { usePostHog } from "@posthog/react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormSelect } from "@/components/ui/form-select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BASIS_OTHER_MAX, REVIEW_NOTE_MAX, type Application, type Review } from "./model";
import {
  basisKeys,
  basisLabels,
  coreRatingDescriptions,
  decisionKeys,
  decisionLabels,
  decisionResultLabels,
  extraRatingDescriptions,
  projectFieldCopy,
  ratingDescription,
  ratingShortLabel,
  ratingSummary,
  ratingValues,
  type BasisKey,
  type ProjectFieldKey,
  type Ratings,
} from "./project-fields";
import { usePrototype } from "./store";

const emptyReview: Review = { ratings: {}, note: "", basis: [], basisOther: "" };
const dateFormat = new Intl.DateTimeFormat("pl-PL", { dateStyle: "medium", timeStyle: "short" });

export function reviewOf(application: Application): Review {
  return application.review ?? emptyReview;
}

/** Saves a rating change for one field; the same value again clears it. */
export function useRatingSaver(application: Application) {
  const { run } = usePrototype();
  return (key: ProjectFieldKey, value: number | undefined) => {
    const ratings: Ratings = { ...reviewOf(application).ratings };
    if (value === undefined) delete ratings[key];
    else ratings[key] = value;
    run({ type: "review", applicationId: application.id, ratings });
  };
}

export function RatingSum({ application }: { application: Application }) {
  const summary = ratingSummary(application.projectFields, application.review?.ratings);
  return (
    <span
      className="rating-sum"
      title="Suma moich ocen pól 1–3, w nawiasie z polem 4, jeśli zostało ocenione"
    >
      Moje oceny: {summary.text}
    </span>
  );
}

export function SyntheticTag({ application }: { application: Pick<Application, "synthetic"> }) {
  return application.synthetic ? <span className="synthetic-tag">Dane syntetyczne</span> : null;
}

/** Field text, or the "brak" marker for empty fields 1–3 and a dash for an empty field 4. */
export function FieldAnswer({
  application,
  field,
}: {
  application: Pick<Application, "projectFields">;
  field: ProjectFieldKey;
}) {
  const text = application.projectFields?.[field].trim() ?? "";
  if (text) return <p className="field-answer">{text}</p>;
  if (field === "extra")
    return (
      <p className="field-answer field-dash" aria-label="Pole puste">
        —
      </p>
    );
  return (
    <p className="field-answer">
      <span className="field-empty">brak</span>
      <span className="field-empty-note">Liczy się jako 0.</span>
    </p>
  );
}

export function RatingScale({ field }: { field?: ProjectFieldKey }) {
  const extra = field === "extra";
  const rows = Object.entries(extra ? extraRatingDescriptions : coreRatingDescriptions).filter(
    ([, text]) => !text.startsWith("Między"),
  );
  return (
    <details className="rating-scale">
      <summary>{extra ? "Opis ocen pola 4" : "Opis ocen 1–5"}</summary>
      <dl>
        {rows.map(([value, text]) => (
          <div key={value}>
            <dt>{value}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      {!extra && (
        <p className="field-empty-note">
          Pole 4 oceniasz tylko wtedy, gdy uznasz je za wartościowe; ma osobny opis.
        </p>
      )}
    </details>
  );
}

/** Comparison (variant B): one-click 1–5 buttons with the description as tooltip and text. */
export function RatingButtons({
  application,
  field,
  candidateName,
}: {
  application: Application;
  field: ProjectFieldKey;
  candidateName: string;
}) {
  const save = useRatingSaver(application);
  const current = reviewOf(application).ratings[field];
  const descriptionId = useId();
  return (
    <div className="rating-control">
      <div
        className="rating-buttons"
        role="group"
        aria-label={`Ocena pola ${projectFieldCopy[field].number}: ${candidateName}`}
        aria-describedby={descriptionId}
      >
        {ratingValues.map((value) => (
          <Button
            key={value}
            type="button"
            size="xs"
            variant={current === value ? "default" : "outline"}
            className="rating-button"
            data-selected={current === value || undefined}
            aria-pressed={current === value}
            aria-label={`${value} — ${ratingDescription(field, value)}`}
            title={`${value} — ${ratingDescription(field, value)}`}
            onClick={() => save(field, current === value ? undefined : value)}
          >
            {value}
          </Button>
        ))}
      </div>
      <p id={descriptionId} className="rating-description">
        {current
          ? `${current} — ${ratingDescription(field, current)}`
          : field === "extra"
            ? "Oceń, jeśli uznasz to pole za wartościowe."
            : "Bez oceny (liczy się jako 0)."}
      </p>
    </div>
  );
}

/** Single application (variant C): compact select with the full description in each option. */
export function RatingSelect({
  application,
  field,
}: {
  application: Application;
  field: ProjectFieldKey;
}) {
  const save = useRatingSaver(application);
  const current = reviewOf(application).ratings[field];
  const options = [
    { value: "", label: "Bez oceny" },
    ...ratingValues.map((value) => ({
      value: String(value),
      label: `${value} — ${ratingShortLabel(field, value)}`,
    })),
  ];
  const descriptionId = useId();
  return (
    <div className="rating-control" title={current ? undefined : scaleTitle(field)}>
      <FormSelect
        ariaLabel={`Ocena pola ${projectFieldCopy[field].number}. ${projectFieldCopy[field].short}`}
        value={current ? String(current) : ""}
        placeholder="Bez oceny"
        options={options}
        className="rating-select"
        onValueChange={(value) => save(field, value ? Number(value) : undefined)}
      />
      <p id={descriptionId} className="rating-description">
        {current
          ? ratingDescription(field, current)
          : field === "extra"
            ? "Oceń, jeśli uznasz to pole za wartościowe."
            : "Bez oceny (liczy się jako 0)."}
      </p>
    </div>
  );
}
const scaleTitle = (field: ProjectFieldKey) =>
  ratingValues.map((value) => `${value} — ${ratingDescription(field, value)}`).join("\n");

/** Interview note, decision basis and Zaproś / Odłóż / Odrzuć for one application. */
export function DecisionPanel({
  application,
  headingLevel = 3,
  title,
}: {
  application: Application;
  headingLevel?: 2 | 3;
  title?: string;
}) {
  const { run } = usePrototype();
  const posthog = usePostHog();
  const review = reviewOf(application);
  const [note, setNote] = useState(review.note);
  const [basisOther, setBasisOther] = useState(review.basisOther);
  const [announcement, setAnnouncement] = useState("");
  const id = useId();
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const open = ["submitted", "reviewed"].includes(application.stage);
  const save = (update: Partial<Review>) =>
    run({ type: "review", applicationId: application.id, ...update });
  const toggle = (key: BasisKey, checked: boolean) =>
    save({
      basis: checked
        ? basisKeys.filter((x) => x === key || review.basis.includes(x))
        : review.basis.filter((x) => x !== key),
    });
  return (
    <div className="decision-panel">
      {title && <Heading className="decision-title">{title}</Heading>}
      <label className="decision-label" htmlFor={`${id}-note`}>
        O co zapytam na rozmowie
      </label>
      <Textarea
        id={`${id}-note`}
        rows={3}
        maxLength={REVIEW_NOTE_MAX}
        value={note}
        placeholder="Np. czego brakuje w polach i o co dopytać"
        onChange={(event) => setNote(event.target.value)}
        onBlur={() => note !== review.note && save({ note })}
      />
      <fieldset className="decision-basis">
        <legend className="decision-label">Na czym opieram decyzję</legend>
        {basisKeys.map((key) => (
          <label key={key} className="decision-check">
            <Checkbox
              aria-label={basisLabels[key]}
              checked={review.basis.includes(key)}
              onCheckedChange={(checked) => toggle(key, checked)}
            />
            <span>{basisLabels[key]}</span>
          </label>
        ))}
        {review.basis.includes("other") && (
          <Input
            aria-label="Inny powód — własny wpis"
            maxLength={BASIS_OTHER_MAX}
            value={basisOther}
            placeholder="Własny wpis"
            onChange={(event) => setBasisOther(event.target.value)}
            onBlur={() => basisOther !== review.basisOther && save({ basisOther })}
          />
        )}
      </fieldset>
      {review.decision && (
        <p className="decision-result">
          <strong>{decisionResultLabels[review.decision]}</strong>
          {review.decidedAt && (
            <span>
              {" "}
              ·{" "}
              <time dateTime={review.decidedAt}>
                {dateFormat.format(new Date(review.decidedAt))}
              </time>
            </span>
          )}
        </p>
      )}
      {open ? (
        <div className="decision-actions">
          {decisionKeys.map((decision) => (
            <Button
              key={decision}
              type="button"
              size="sm"
              variant={decision === "invite" ? "default" : "outline"}
              aria-pressed={review.decision === decision}
              onClick={() => {
                if (
                  run({
                    type: "decide",
                    applicationId: application.id,
                    decision,
                    note,
                    basisOther,
                  })
                ) {
                  posthog?.capture("application_decision_made", {
                    application_id: application.id,
                    decision,
                  });
                  setAnnouncement(
                    `${application.candidateName}: ${decisionResultLabels[decision]}.`,
                  );
                }
              }}
            >
              {decisionLabels[decision]}
            </Button>
          ))}
        </div>
      ) : (
        <p className="field-empty-note">
          Decyzja zapisana. Dalsze etapy prowadzisz w karcie kandydata.
        </p>
      )}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
