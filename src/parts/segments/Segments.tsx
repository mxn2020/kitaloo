import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { bit, type Pieces } from "../../core/Bit";
import { Seat } from "../../core/Seat";
import { Field, type FieldPiece, type FieldShared } from "../field/Field";
import type { Option } from "../select/Select";

export interface SegmentsProps<V extends string = string> extends Omit<FieldShared, "look"> {
  options: readonly Option<V>[];
  value?: V;
  start?: V;
  onChange?: (value: V) => void;
  /** All segments share the whole width. */
  isWide?: boolean;
  /** Only the icons are shown; the labels are read aloud. */
  isIconOnly?: boolean;
  className?: string;
  pieces?: Pieces<FieldPiece | "group" | "option">;
}
/**
 * Two to five choices side by side, one always on: day, week, month. To switch between pages use `Tabs`.
 *
 * @example
 * <Segments label="View" options={views} value={view} onChange={setView} />
 */
export function Segments<V extends string = string>(props: SegmentsProps<V>) {
  const { options, value, start, onChange, isWide, isIconOnly, pieces } = props;
  return (
    <Field {...props} isGroup>
      <RadioGroup
        {...bit("segments", pieces?.group)}
        data-wide={isWide || undefined}
        value={value}
        defaultValue={start ?? (value === undefined ? options[0]?.value : undefined)}
        onValueChange={(next) => onChange?.(next as V)}
        disabled={props.isDisabled}
      >
        {options.map((one) => (
          <Seat key={one.value}>
            <Radio.Root
              {...bit("segment", pieces?.option)}
              value={one.value}
              disabled={one.isDisabled}
              aria-label={one.label}
              title={isIconOnly ? one.label : undefined}
            >
              {one.icon}
              {!(isIconOnly && one.icon) && <span>{one.label}</span>}
            </Radio.Root>
          </Seat>
        ))}
      </RadioGroup>
    </Field>
  );
}
