import { useEffect, useState } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { useValue } from "../../core/useValue";
import { isHex, toHex, toLch } from "../../theme/colour";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { Field, FieldBox, type FieldPiece, type FieldShared } from "../field/Field";
import { Input } from "@base-ui/react/input";

export interface ColourFieldProps extends FieldShared {
  /** Hex: "#2a7f62". */
  value?: string;
  start?: string;
  onChange?: (hex: string) => void;
  /** Colours to take with one press, for instance those of a brand. */
  swatches?: readonly string[];
  className?: string;
  pieces?: Pieces<FieldPiece | "swatch">;
}
/**
 * A colour: pick it with the device's own picker, type it as hex, or take one of the offered ones.
 *
 * @example
 * <ColourField label="Accent" value={accent} onChange={setAccent} swatches={["#0b5468", "#c22f3d"]} />
 */
export function ColourField(props: ColourFieldProps) {
  const { value, start = "#808080", onChange, swatches, pieces } = props;
  const say = useWords(enParts);
  const [colour, setColour] = useValue(value, start, onChange);
  const [text, setText] = useState(colour);
  useEffect(() => {
    setText(colour);
  }, [colour]);
  const type = (next: string) => {
    setText(next);
    const hex = next.startsWith("#") ? next : `#${next}`;
    if (isHex(hex) && hex.length === 7) setColour(hex.toLowerCase());
  };
  const isWrong = text !== colour && !isHex(text.startsWith("#") ? text : `#${text}`);
  return (
    <Field
      {...props}
      error={props.error ?? (isWrong && text.length > 6 ? say("colour.wrong") : undefined)}
    >
      <FieldBox
        look={props.look}
        piece={pieces?.box}
        before={
          <input
            type="color"
            data-k="colour-well"
            aria-label={say("colour.pick")}
            value={colour}
            disabled={props.isDisabled}
            onChange={(event) => setColour(event.target.value)}
          />
        }
      >
        <Input
          {...bit("field-input", pieces?.input)}
          value={text}
          onValueChange={type}
          onBlur={() => {
            // "#f60" is a whole colour too, but only once nobody types on.
            const hex = text.startsWith("#") ? text : `#${text}`;
            if (!isHex(hex)) setText(colour);
            else setColour(toHex(toLch(hex)));
          }}
          spellCheck={false}
          autoComplete="off"
          maxLength={7}
        />
      </FieldBox>
      {swatches && (
        <div data-k="colour-swatches">
          {swatches.map((one) => (
            <button
              key={one}
              type="button"
              {...bit(
                "colour-swatch",
                typeof pieces?.swatch === "string" ? pieces.swatch : undefined,
              )}
              style={{ background: one }}
              aria-label={one}
              aria-pressed={one.toLowerCase() === colour.toLowerCase()}
              onClick={() => setColour(one)}
            />
          ))}
        </div>
      )}
    </Field>
  );
}
