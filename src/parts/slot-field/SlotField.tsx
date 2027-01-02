import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { bit, type Pieces } from "../../core/Bit";
import { Seat } from "../../core/Seat";
import { Field, type FieldPiece, type FieldShared } from "../field/Field";
import type { Option } from "../select/Select";

export interface SlotFieldProps<V extends string = string> extends Omit<FieldShared, "look"> {
  /** Those with `isDisabled` are struck through: taken, sold out. A `hint` stands small below. */
  options: readonly Option<V>[];
  value?: V | null;
  start?: V;
  onChange?: (value: V) => void;
  className?: string;
  pieces?: Pieces<FieldPiece | "group" | "option">;
}
/**
 * One out of many short choices, all in sight: the free times of a day, sizes, amounts. As many stand beside each other
 * as fit. For two to five use `Segments`, for choices with a sentence `RadioGroup`.
 *
 * @example
 * <SlotField label="Time" options={[{ value: "09:00", label: "09:00" }, { value: "09:30", label: "09:30", isDisabled: true }]} value={time} onChange={setTime} />
 */
export function SlotField<V extends string = string>(props: SlotFieldProps<V>) {
  const { options, value, start, onChange, pieces } = props;
  return (
    <Field {...props} isGroup>
      <RadioGroup
        {...bit("slots", pieces?.group)}
        value={value}
        defaultValue={start}
        onValueChange={(next) => onChange?.(next as V)}
        disabled={props.isDisabled}
        required={props.isRequired}
      >
        {options.map((one) => (
          <Seat key={one.value}>
            <Radio.Root
              {...bit("slot", pieces?.option)}
              value={one.value}
              disabled={one.isDisabled}
              aria-label={one.hint ? `${one.label}, ${one.hint}` : one.label}
            >
              {one.icon}
              <span>{one.label}</span>
              {one.hint && <small>{one.hint}</small>}
            </Radio.Root>
          </Seat>
        ))}
      </RadioGroup>
    </Field>
  );
}
