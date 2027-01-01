import type { ChangeEvent } from "react";
import { useLook } from "../../core/context";
import { FRAME } from "../field/frame";
import type { AskOptions } from "./questions";

interface Props {
  options: Partial<AskOptions>;
  value: string;
  error: string | undefined;
  onChange: (words: string) => void;
}
/** One plain field. It looks like all the others and needs none of their code, so that a question weighs little. */
export function QuestionField({ options, value, error, onChange }: Props) {
  const { label, hint, placeholder, most, type = "text", isLong } = options;
  const look = useLook("field", undefined, "box");
  const note = error ?? hint;
  const shared = {
    "data-k": "field-input",
    "data-first": "",
    id: "k-question-field",
    value,
    placeholder,
    maxLength: most,
    autoComplete: "off",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": note ? "k-question-note" : undefined,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(event.target.value),
  };
  return (
    <div data-k="field" data-invalid={error ? "" : undefined}>
      <label data-k="field-label" htmlFor="k-question-field">
        {label}
      </label>
      <div data-k={FRAME} data-look={look} data-tall={isLong || undefined}>
        {isLong ? <textarea rows={4} {...shared} /> : <input type={type} {...shared} />}
      </div>
      {note && (
        <div
          data-k={error ? "field-error" : "field-hint"}
          id="k-question-note"
          role={error ? "alert" : undefined}
        >
          {note}
        </div>
      )}
    </div>
  );
}
