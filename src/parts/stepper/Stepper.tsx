import { type ReactNode, useId } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useKit } from "../../core/context";
import { useValue } from "../../core/useValue";
import { enBasic } from "../../words/en/basic";
import { useWords } from "../../words/useWords";
import { IconButton } from "../icon-button/IconButton";
import { IconMinus, IconPlus } from "../icon/icons";

export interface StepperProps {
  label: ReactNode;
  hint?: ReactNode;
  value?: number;
  start?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** "3 lessons" in place of "3". */
  say?: (value: number) => string;
  className?: string;
  pieces?: Pieces<"root" | "label" | "value">;
}
/**
 * A small amount, changed with two large buttons at the end of a row. Nothing to type, so no keys open on a phone.
 *
 * @example
 * <Stepper label="Guests" min={1} max={12} value={guests} onChange={setGuests} />
 */
export function Stepper({
  label,
  hint,
  value,
  start = 0,
  onChange,
  min = 0,
  max = 99,
  step = 1,
  say: write,
  className,
  pieces,
}: StepperProps) {
  const say = useWords(enBasic);
  const { language } = useKit();
  const id = useId();
  const [count, setCount] = useValue(value, start, onChange);
  const go = (by: number) => setCount(Math.min(max, Math.max(min, count + by)));
  return (
    <Bit k="stepper" role="group" aria-labelledby={id} className={className} piece={pieces?.root}>
      <Bit as="span" k="stepper-label" id={id} piece={pieces?.label}>
        {label}
        {hint && <small>{hint}</small>}
      </Bit>
      <IconButton
        label={say("decrease")}
        kind="plain"
        disabled={count <= min}
        onClick={() => go(-step)}
      >
        <IconMinus />
      </IconButton>
      <Bit as="output" k="stepper-value" aria-live="polite" piece={pieces?.value}>
        {write ? write(count) : count.toLocaleString(language)}
      </Bit>
      <IconButton
        label={say("increase")}
        kind="plain"
        disabled={count >= max}
        onClick={() => go(step)}
      >
        <IconPlus />
      </IconButton>
    </Bit>
  );
}
