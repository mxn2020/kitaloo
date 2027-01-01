import { Field as Base } from "@base-ui/react/field";
import { type ComponentPropsWithRef, useLayoutEffect, useRef } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { useValue } from "../../core/useValue";
import { Field, FieldBox, type FieldPiece, type FieldShared } from "../field/Field";

type Native = Omit<
  ComponentPropsWithRef<"textarea">,
  "value" | "defaultValue" | "onChange" | "name" | "disabled" | "required" | "ref"
>;
export interface TextAreaProps extends Native, FieldShared {
  value?: string;
  start?: string;
  onChange?: (value: string) => void;
  /** Lines when empty. Default 3. */
  rows?: number;
  /** It grows with the text up to this many lines, then it scrolls. Default 14. */
  most?: number;
  /** Counts down to this many characters once few are left. */
  limit?: number;
  pieces?: Pieces<FieldPiece>;
}
/**
 * Text of several lines that grows while one writes.
 *
 * @example
 * <TextArea label="Message" limit={500} value={text} onChange={setText} />
 */
export function TextArea({
  label,
  isLabelHidden,
  hint,
  error,
  isOptional,
  isRequired,
  isDisabled,
  name,
  look,
  value,
  start = "",
  onChange,
  rows = 3,
  most = 14,
  limit,
  pieces,
  className,
  ...rest
}: TextAreaProps) {
  const box = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useValue(value, start, onChange);
  useLayoutEffect(() => {
    const area = box.current;
    if (!area || CSS.supports("field-sizing", "content")) return;
    // Browsers that cannot do it in CSS are measured.
    area.style.height = "auto";
    area.style.height = `${area.scrollHeight}px`;
  }, [text]);
  const left = limit === undefined ? Infinity : limit - text.length;
  const count = limit !== undefined && left < Math.max(20, limit * 0.2) && (
    <span data-k="text-area-count" data-over={left < 0 || undefined}>
      {text.length} / {limit}
    </span>
  );
  return (
    <Field
      {...{
        label,
        isLabelHidden,
        hint,
        error,
        isOptional,
        isRequired,
        isDisabled,
        name,
        pieces,
        className,
      }}
    >
      <FieldBox look={look} piece={pieces?.box} isTall>
        <Base.Control
          {...bit("field-input", pieces?.input)}
          data-area=""
          value={text}
          onValueChange={setText}
          required={isRequired}
          render={
            <textarea
              {...rest}
              ref={box}
              rows={rows}
              style={{ "--_rows": rows, "--_most": most } as Record<string, number>}
            />
          }
        />
        {count}
      </FieldBox>
    </Field>
  );
}
