import { useLayoutEffect, useRef, useState } from "react";
import { usePostHog } from "@posthog/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ApplicationRecord } from "./application-record";
import { nextStages, stageLabels, type Application } from "./model";
import { usePrototype } from "./store";
import { MatchScore } from "./match-score";
import { projectFieldCopy, projectFieldKeys } from "./project-fields";
import { DecisionPanel, RatingScale, RatingSelect, RatingSum } from "./review-panel";

export function RecruitingApplication({ application }: { application: Application }) {
  const { state, run } = usePrototype();
  const posthog = usePostHog();
  const [note, setNote] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const statusRef = useRef<HTMLSpanElement>(null);
  const pendingFocus = useRef(false);
  const company = state.companies.find((item) => item.id === application.companyId);
  const availableStages = nextStages[application.stage];
  // E9: before the interview invitation, the scorecard owns the decision for project-field applications.
  const scorecardDecides =
    Boolean(application.projectFields) && ["submitted", "reviewed"].includes(application.stage);

  useLayoutEffect(() => {
    if (pendingFocus.current) {
      statusRef.current?.focus();
      pendingFocus.current = false;
    }
  }, [application.stage]);

  return (
    <>
      <ApplicationRecord
        application={application}
        companyName={company?.name ?? ""}
        audience="employer"
        history={application.events}
        statusRef={statusRef}
        scorecard={application.projectFields && <Scorecard application={application} />}
        footer={
          scorecardDecides ? (
            <p className="record-caption">Oceny i decyzję zapiszesz w karcie oceny.</p>
          ) : availableStages.length > 0 ? (
            <>
              <p className="record-caption">Notatka zapisze się w historii po zmianie etapu.</p>
              <div className="record-actions">
                {availableStages.map((stage) => (
                  <Button
                    key={stage}
                    variant={stage === "rejected" ? "outline" : "default"}
                    onClick={() => {
                      if (run({ type: "stage", applicationId: application.id, stage, note })) {
                        posthog?.capture("application_stage_changed", {
                          application_id: application.id,
                          stage,
                          has_note: note.trim().length > 0,
                        });
                        setNote("");
                        setAnnouncement(`Zapisano etap: ${stageLabels[stage]}.`);
                        pendingFocus.current = true;
                      }
                    }}
                  >
                    {stageLabels[stage]}
                  </Button>
                ))}
              </div>
            </>
          ) : (
            <p className="record-caption">
              {stageLabels[application.stage]}. Brak kolejnych działań w tym procesie.
            </p>
          )
        }
      >
        {availableStages.length > 0 && !scorecardDecides ? (
          <>
            <h3>
              <label htmlFor="recruiting-note">Notatka rekrutacyjna</label>
            </h3>
            <p className="record-caption" id="recruiting-note-hint">
              Widoczna tylko pracodawcy w tym scenariuszu.
            </p>
            <Textarea
              id="recruiting-note"
              aria-label="Notatka rekrutacyjna (widoczna pracodawcy)"
              aria-describedby="recruiting-note-hint"
              maxLength={12000}
              rows={4}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Co warto sprawdzić w rozmowie?"
            />
          </>
        ) : null}
      </ApplicationRecord>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  );
}

function Scorecard({ application }: { application: Application }) {
  return (
    <section className="scorecard" aria-labelledby="scorecard-heading">
      <div className="scorecard-head">
        <h2 id="scorecard-heading">Karta oceny</h2>
        <MatchScore score={application.score} />
      </div>
      <ul className="scorecard-rows">
        {projectFieldKeys.map((field) => {
          const empty = !application.projectFields?.[field].trim();
          return (
            <li key={field}>
              <span>
                {projectFieldCopy[field].number}. {projectFieldCopy[field].short}
              </span>
              {empty ? (
                <span className="field-empty-note">
                  {field === "extra" ? "puste — nie liczy się" : "brak — liczy się jako 0"}
                </span>
              ) : (
                <RatingSelect application={application} field={field} />
              )}
            </li>
          );
        })}
      </ul>
      <p className="scorecard-sum">
        <RatingSum application={application} />
      </p>
      <RatingScale />
      {application.projectFields?.extra.trim() && <RatingScale field="extra" />}
      <DecisionPanel application={application} />
    </section>
  );
}
