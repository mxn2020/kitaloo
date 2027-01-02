import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { bit, type Pieces } from "../../core/Bit";
import { Seat } from "../../core/Seat";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { Field, type FieldPiece, type FieldShared } from "../field/Field";
import { IconStar } from "../icon/icons";

export interface RatingProps extends Omit<FieldShared, "look"> {
  value?: number | null;
  start?: number;
  onChange?: (value: number) => void;
  /** How many stars. Default 5. */
  all?: number;
  /** Only shows a value; halves and thirds are drawn exactly. */
  isReadOnly?: boolean;
  className?: string;
  pieces?: Pieces<FieldPiece | "star">;
}
/**
 * Stars to give or to show. Arrow keys work, and the value is read aloud as "4 of 5".
 *
 * @example
 * <Rating label="How was it?" value={stars} onChange={setStars} />
 */
export function Rating(props: RatingProps) {
  const { value, start, onChange, all = 5, isReadOnly, pieces } = props;
  const say = useWords(enParts);
  const stars = Array.from({ length: all }, (_, i) => i + 1);
  if (isReadOnly) {
    const has = value ?? start ?? 0;
    return (
      <span
        data-k="rating"
        className={props.className}
        role="img"
        aria-label={has ? say("rating.value", { n: has, all }) : say("rating.none")}
      >
        {stars.map((one) => {
          const part = Math.min(1, Math.max(0, has - one + 1));
          return (
            <span key={one} data-k="rating-shown">
              <IconStar />
              <span style={{ width: `${part * 100}%` }}>
                <IconStar />
              </span>
            </span>
          );
        })}
      </span>
    );
  }
  return (
    <Field {...props} isGroup>
      <RadioGroup
        data-k="rating"
        value={value === undefined ? undefined : value}
        defaultValue={start}
        onValueChange={(next) => onChange?.(Number(next))}
        disabled={props.isDisabled}
      >
        {stars.map((one) => (
          <Seat key={one}>
            <Radio.Root
              {...bit("rating-star", pieces?.star)}
              value={one}
              aria-label={say("rating.value", { n: one, all })}
            >
              <IconStar size="1.6em" />
            </Radio.Root>
          </Seat>
        ))}
      </RadioGroup>
    </Field>
  );
}
