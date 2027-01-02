import { Radio } from "@base-ui/react/radio";
import { RadioGroup as Base } from "@base-ui/react/radio-group";
import { bit, Bit, type Pieces } from "../../core/Bit";
import { Seat } from "../../core/Seat";
import { CHOICE } from "../choice/choice";
import { Field, type FieldPiece, type FieldShared } from "../field/Field";
import type { Option } from "../select/Select";

export interface RadioGroupProps<V extends string = string> extends FieldShared {
  options: readonly Option<V>[];
  value?: V | null;
  start?: V;
  onChange?: (value: V) => void;
  /** rows: one below the other · cards: each choice its own frame, for choices that need a hint */
  kind?: "rows" | "cards";
  className?: string;
  pieces?: Pieces<FieldPiece | "group" | "option" | "dot">;
}
/**
 * One out of a few, all in sight. As cards each choice has room for a sentence, an icon or a price: `icon`
 * takes any element and stands at the end, also `<strong>€9</strong>`. For many short choices take `SlotField`.
 *
 * @example
 * <RadioGroup label="Delivery" kind="cards" options={ways} value={way} onChange={setWay} />
 */
export function RadioGroup<V extends string = string>(props: RadioGroupProps<V>) {
  const { options, value, start, onChange, kind = "rows", pieces } = props;
  return (
    <Field {...props} isGroup>
      <Base
        {...bit("radio-group", pieces?.group)}
        data-kind={kind}
        value={value}
        defaultValue={start}
        onValueChange={(next) => onChange?.(next as V)}
        disabled={props.isDisabled}
        required={props.isRequired}
      >
        {options.map((one) => (
          <Seat key={one.value}>
            <Bit
              as="label"
              k={CHOICE}
              data-card={kind === "cards" || undefined}
              data-disabled={one.isDisabled || undefined}
              piece={pieces?.option}
            >
              <Radio.Root
                {...bit("radio", pieces?.dot)}
                value={one.value}
                disabled={one.isDisabled}
              >
                <Radio.Indicator data-k="radio-mark" />
              </Radio.Root>
              <span data-k="choice-label">
                {one.label}
                {one.hint && <small data-k="choice-hint">{one.hint}</small>}
              </span>
              {one.icon}
            </Bit>
          </Seat>
        ))}
      </Base>
    </Field>
  );
}
