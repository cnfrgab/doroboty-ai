import { useState, type CSSProperties } from "react";
import { Link, useSearchParams } from "react-router";
import { Tabs } from "@base-ui/react/tabs";
import { BackLink } from "@/components/back-link";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormSelect } from "@/components/ui/form-select";
import { categoryLabels } from "@/features/jobs/presentation";
import { currentPerson, stageLabels, type Application } from "./model";
import { MatchScore } from "./match-score";
import {
  projectFieldCopy,
  projectFieldKeys,
  ratingProgress,
  type ProjectFieldKey,
} from "./project-fields";
import {
  DecisionPanel,
  FieldAnswer,
  RatingButtons,
  RatingScale,
  RatingSum,
  SyntheticTag,
} from "./review-panel";
import { Empty, PageTitle } from "./shell";
import { usePrototype } from "./store";

export const MAX_COMPARED = 3;
export const compareLink = (ids: string[]) =>
  `/app/kandydaci/porownanie?ids=${ids.map(encodeURIComponent).join(",")}`;

/** E9 comparison, variant B: summary strip, one question at a time, then decisions. */
export function ComparePage() {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const [params, setParams] = useSearchParams();
  const [field, setField] = useState<ProjectFieldKey>("project");
  const ids = (params.get("ids") ?? "").split(",").filter(Boolean);
  const own = state.applications.filter((a) => a.companyId === person.companyId);
  const chosen = ids
    .map((id) => own.find((a) => a.id === id))
    .filter((a): a is Application => Boolean(a))
    .slice(0, MAX_COMPARED);
  const jobId = chosen[0]?.jobId;
  const compared = chosen.filter((a) => a.jobId === jobId);
  if (compared.length < 2)
    return (
      <>
        <PageTitle>Porównanie kandydatów</PageTitle>
        <Empty>
          <p className="mb-4">
            Wybierz na liście od 2 do {MAX_COMPARED} kandydatów z tej samej oferty.
          </p>
          <Link className={buttonVariants({ variant: "outline" })} to="/app/kandydaci">
            Wróć do kandydatów
          </Link>
        </Empty>
      </>
    );
  const job = state.jobs.find((j) => j.id === jobId);
  const others = own.filter((a) => a.jobId === jobId && !compared.some((c) => c.id === a.id));
  const setIds = (next: string[]) =>
    setParams({ ids: next.join(",") }, { replace: true, preventScrollReset: true });
  const index = projectFieldKeys.indexOf(field);
  const copy = projectFieldCopy[field];
  const candidatePerson = (a: Application) => state.people.find((p) => p.id === a.candidateId);
  return (
    <section
      className="compare-page"
      style={{ "--compare-count": compared.length } as CSSProperties}
    >
      <BackLink to="/app/kandydaci">Kandydaci</BackLink>
      <PageTitle
        action={
          others.length > 0 && compared.length < MAX_COMPARED ? (
            <FormSelect
              ariaLabel="Dodaj kandydata do porównania"
              placeholder="+ dodaj kandydata"
              value=""
              className="compare-add"
              options={others.map((a) => ({
                value: a.id,
                label: `${a.candidateName} · Match Score ${a.score}%`,
              }))}
              onValueChange={(id) => id && setIds([...compared.map((a) => a.id), id])}
            />
          ) : undefined
        }
      >
        Porównanie kandydatów
      </PageTitle>
      <p className="compare-context">
        {job?.title} · {compared.length} z {own.filter((a) => a.jobId === jobId).length} zgłoszeń
      </p>

      <ul className="compare-strip" aria-label="Porównywani kandydaci">
        {compared.map((a) => {
          const profile = candidatePerson(a);
          return (
            <li key={a.id} className="prototype-panel compare-card">
              <h2>{a.candidateName}</h2>
              <p className="compare-card-meta">
                {profile?.headline} · {job ? categoryLabels[job.category] : ""} ·{" "}
                {stageLabels[a.stage]}
              </p>
              <div className="compare-card-facts">
                <MatchScore score={a.score} />
                <RatingSum application={a} />
                <SyntheticTag application={a} />
              </div>
              <ol className="rating-progress" aria-label="Postęp oceniania">
                {ratingProgress(a.projectFields, a.review?.ratings).map((item) => (
                  <li
                    key={item.key}
                    data-state={item.rated ? "rated" : item.empty ? "empty" : "open"}
                  >
                    {projectFieldCopy[item.key].number}
                    <span className="sr-only">
                      {item.rated ? " oceniono" : item.empty ? " puste" : " do oceny"}
                    </span>
                  </li>
                ))}
              </ol>
              <details className="compare-profile">
                <summary>Zwykła odpowiedź i profil</summary>
                <p>{a.answer}</p>
                {profile?.bio && <p className="compare-card-meta">{profile.bio}</p>}
                <Link className="compare-link" to={`/app/kandydaci/${a.id}`}>
                  Otwórz kartę kandydata
                </Link>
              </details>
              <Button
                variant="ghost"
                size="xs"
                className="compare-remove"
                disabled={compared.length <= 2}
                onClick={() => setIds(compared.filter((c) => c.id !== a.id).map((c) => c.id))}
              >
                Usuń z porównania
              </Button>
            </li>
          );
        })}
      </ul>

      <Tabs.Root value={field} onValueChange={(value) => setField(value as ProjectFieldKey)}>
        <Tabs.List className="record-tabs compare-tabs" aria-label="Pytania" activateOnFocus>
          {projectFieldKeys.map((key) => (
            <Tabs.Tab
              key={key}
              value={key}
              className="record-tab"
              render={<Button variant="ghost" />}
            >
              {projectFieldCopy[key].number}. {projectFieldCopy[key].short}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        {projectFieldKeys.map((key) => (
          <Tabs.Panel key={key} value={key} className="record-sheet compare-question">
            {key === field && (
              <>
                <div className="compare-question-head">
                  <div>
                    <p className="compare-context">
                      Pytanie {copy.number} z {projectFieldKeys.length}
                    </p>
                    <h2>{copy.label}</h2>
                  </div>
                  <RatingScale field={key === "extra" ? "extra" : undefined} />
                </div>
                <ul className="compare-answers" aria-label={`Odpowiedzi na pytanie ${copy.number}`}>
                  {compared.map((a) => (
                    <li key={a.id}>
                      <h3>{a.candidateName}</h3>
                      <FieldAnswer application={a} field={key} />
                      {a.projectFields?.[key].trim() ? (
                        <RatingButtons
                          application={a}
                          field={key}
                          candidateName={a.candidateName}
                        />
                      ) : null}
                    </li>
                  ))}
                </ul>
                <div className="compare-nav">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={index === 0}
                    onClick={() => setField(projectFieldKeys[index - 1])}
                  >
                    ← Poprzednie pytanie
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={index === projectFieldKeys.length - 1}
                    onClick={() => setField(projectFieldKeys[index + 1])}
                  >
                    Następne pytanie →
                  </Button>
                </div>
              </>
            )}
          </Tabs.Panel>
        ))}
      </Tabs.Root>

      <h2 className="compare-section-title">Decyzje</h2>
      <ul className="compare-decisions">
        {compared.map((a) => (
          <li key={a.id} className="prototype-panel">
            <DecisionPanel application={a} title={a.candidateName} />
          </li>
        ))}
      </ul>
    </section>
  );
}
