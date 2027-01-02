import { NumberField as Base } from "@base-ui/react/number-field";
import type { ReactNode } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { useKit, useLook } from "../../core/context";
import { enBasic } from "../../words/en/basic";
import { useWords } from "../../words/useWords";
import { Field, type FieldPiece, type FieldShared } from "../field/Field";
import { IconMinus, IconPlus } from "../icon/icons";

export interface NumberFieldProps extends FieldShared {
  value?: number | null;
  start?: number;
  onChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  /** How the number is written: `{ style: "currency", currency: "EUR" }`, `{ style: "percent" }` … */
  format?: Intl.NumberFormatOptions;
  before?: ReactNode;
  placeholder?: string;
  className?: string;
  pieces?: Pieces<FieldPiece | "less" | "more">;
}
/**
 * A number with plus and minus. Arrow keys count, Shift makes large steps, and it is written as the language writes it:
 * 1.250,50 in German, 1,250.50 in English.
 *
 * @example
 * <NumberField label="Seats" min={1} max={40} value={seats} onChange={setSeats} />
 */
export function NumberField(props: NumberFieldProps) {
  const { value, start, onChange, min, max, step, format, before, placeholder, pieces } = props;
  const say = useWords(enBasic);
  const { language } = useKit();
  const look = useLook("field", props.look, "box");
  return (
    <Field {...props}>
      <Base.Root
        data-k="number-field"
        value={value}
        defaultValue={start}
        onValueChange={(next) => onChange?.(next)}
        min={min}
        max={max}
        step={step}
        format={format}
        locale={language}
        required={props.isRequired}
        disabled={props.isDisabled}
      >
        <Base.Group
          {...bit("field-box", pieces?.box)}
          data-look={look}
          data-number={props.format ? "long" : ""}
        >
          <Base.Decrement {...bit("number-step", pieces?.less)} aria-label={say("decrease")}>
            <IconMinus />
          </Base.Decrement>
          {before && <span data-k="field-before">{before}</span>}
          <Base.Input {...bit("field-input", pieces?.input)} placeholder={placeholder} />
          <Base.Increment {...bit("number-step", pieces?.more)} aria-label={say("increase")}>
            <IconPlus />
          </Base.Increment>
        </Base.Group>
      </Base.Root>
    </Field>
  );
}
