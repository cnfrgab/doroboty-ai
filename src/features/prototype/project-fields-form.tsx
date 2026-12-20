import { Textarea } from "@/components/ui/textarea";
import {
  PROJECT_FIELD_MAX,
  projectFieldCopy,
  projectFieldKeys,
  projectFieldsIntro,
  type ProjectFields,
} from "./project-fields";

/** E9 variant A: four optional project fields below the application answer. */
export function ProjectFieldsSection({
  value,
  disabled,
  onChange,
}: {
  value: ProjectFields;
  disabled?: boolean;
  onChange: (next: ProjectFields) => void;
}) {
  return (
    <section
      className="application-form-section project-fields"
      aria-labelledby="project-fields-title"
    >
      <div className="project-fields-heading">
        <h3 id="project-fields-title">Twój projekt</h3>
        <span className="project-fields-optional">Opcjonalne</span>
      </div>
      <p className="project-fields-intro">{projectFieldsIntro}</p>
      {projectFieldKeys.map((key) => {
        const copy = projectFieldCopy[key];
        const id = `project-field-${key}`;
        const length = value[key].length;
        return (
          <div className="project-field" key={key}>
            <label htmlFor={id} className="project-field-label">
              {copy.number}. {copy.label}
            </label>
            <p id={`${id}-hint`} className="application-help">
              {copy.hint}
            </p>
            <Textarea
              id={id}
              disabled={disabled}
              maxLength={PROJECT_FIELD_MAX}
              rows={3}
              value={value[key]}
              aria-describedby={`${id}-hint ${id}-count`}
              onChange={(event) => onChange({ ...value, [key]: event.target.value })}
            />
            <p
              id={`${id}-count`}
              className="project-field-count"
              data-limit={length >= PROJECT_FIELD_MAX || undefined}
            >
              {length}/{PROJECT_FIELD_MAX} znaków
            </p>
          </div>
        );
      })}
    </section>
  );
}
