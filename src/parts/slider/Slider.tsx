import { Slider as Base } from "@base-ui/react/slider";
import { bit, type Pieces } from "../../core/Bit";
import { useKit } from "../../core/context";
import { Field, type FieldPiece, type FieldShared } from "../field/Field";

type Range = readonly [number, number];
export interface SliderProps<T extends number | Range = number> extends Omit<FieldShared, "look"> {
  /** One number, or two for a range. */
  value?: T;
  start?: T;
  onChange?: (value: T) => void;
  /** When the hand lets go; for work that takes longer. */
  onDone?: (value: T) => void;
  min?: number;
  max?: number;
  step?: number;
  format?: Intl.NumberFormatOptions;
  /** Writes the value in your own words: `(v) => `${v} km``. */
  say?: (value: number) => string;
  isValueHidden?: boolean;
  className?: string;
  pieces?: Pieces<FieldPiece | "track" | "fill" | "thumb" | "value">;
}
/**
 * A number by feeling, or a range with two knobs. The value stands beside the label; where the exact number matters,
 * use `NumberField`.
 *
 * @example
 * <Slider label="Volume" value={volume} onChange={setVolume} />
 * @example
 * <Slider label="Price" value={[20, 80]} onChange={setRange} format={{ style: "currency", currency: "EUR" }} />
 */
export function Slider<T extends number | Range = number>(props: SliderProps<T>) {
  const {
    value,
    start,
    onChange,
    onDone,
    min = 0,
    max = 100,
    step = 1,
    format,
    say,
    pieces,
  } = props;
  const { language } = useKit();
  const first = value ?? start ?? (min as T);
  const count = Array.isArray(first) ? 2 : 1;
  const give = (next: number | readonly number[]) =>
    (typeof next === "number" ? next : [...next]) as unknown as T;
  return (
    <Field {...props} isGroup>
      <Base.Root
        data-k="slider"
        value={value}
        defaultValue={value === undefined ? first : undefined}
        onValueChange={(next) => onChange?.(give(next))}
        onValueCommitted={(next) => onDone?.(give(next))}
        min={min}
        max={max}
        step={step}
        format={format}
        locale={language}
        disabled={props.isDisabled}
        thumbAlignment="edge"
      >
        {!props.isValueHidden && (
          <Base.Value {...bit("slider-value", pieces?.value)}>
            {(texts, values) => (say ? values.map(say) : texts).join(" – ")}
          </Base.Value>
        )}
        <Base.Control data-k="slider-control">
          <Base.Track {...bit("slider-track", pieces?.track)}>
            <Base.Indicator {...bit("slider-fill", pieces?.fill)} />
            {Array.from({ length: count }, (_, i) => (
              <Base.Thumb
                key={i}
                index={i}
                {...bit("slider-thumb", pieces?.thumb)}
                aria-label={typeof props.label === "string" ? props.label : undefined}
                getAriaValueText={say ? (_text, number) => say(number) : undefined}
              />
            ))}
          </Base.Track>
        </Base.Control>
      </Base.Root>
    </Field>
  );
}
