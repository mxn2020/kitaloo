import { NumberField as Base } from "@base-ui/react/number-field";
import { type ReactNode, useRef } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { useKit, useLook } from "../../core/context";
import { useValue } from "../../core/useValue";
import { enBasic } from "../../words/en/basic";
import { useWords } from "../../words/useWords";
import { Field, type FieldPiece, type FieldShared } from "../field/Field";
import { IconMinus, IconPlus } from "../icon/icons";
import { readForeign } from "../../core/readNumber";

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
 * 1.250,50 in German, 1,250.50 in English. Typed the other way round, 240,50 in English, it is understood too.
 *
 * @example
 * <NumberField label="Seats" min={1} max={40} value={seats} onChange={setSeats} />
 */
export function NumberField(props: NumberFieldProps) {
  const { min, max, step, format, before, placeholder, pieces } = props;
  const say = useWords(enBasic);
  const { language } = useKit();
  const look = useLook("field", props.look, "box");
  const [value, setValue] = useValue(props.value, props.start ?? null, props.onChange);
  /** Was the last thing typed with foreign marks? The base part counts on from its own reading of it, so we count. */
  const isForeign = useRef(false);
  const take = (
    next: number | null,
    { event, reason, direction }: Base.Root.ChangeEventDetails,
  ) => {
    const box = event.target;
    const isTyped = reason.startsWith("input-") && box instanceof HTMLInputElement;
    const typed = isTyped ? readForeign(box.value, language) : undefined;
    const isStep = !isTyped && isForeign.current;
    if (isTyped) isForeign.current = typed !== undefined;
    if (typed === undefined && !isStep) return setValue(next);
    const by = (direction ?? 0) * (step ?? 1) * ("shiftKey" in event && event.shiftKey ? 10 : 1);
    const size = isStep
      ? Number(((value ?? 0) + by).toFixed(10))
      : (typed ?? 0) / (format?.style === "percent" ? 100 : 1);
    setValue(Math.min(max ?? size, Math.max(min ?? size, size)));
  };
  return (
    <Field {...props}>
      <Base.Root
        data-k="number-field"
        value={value}
        onValueChange={(next, details) => take(next, details)}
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
