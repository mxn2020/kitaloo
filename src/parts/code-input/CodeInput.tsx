import { OTPField } from "@base-ui/react/otp-field";
import { useLook } from "../../core/context";
import { bit, type Pieces } from "../../core/Bit";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { Field, type FieldPiece, type FieldShared } from "../field/Field";

export interface CodeInputProps extends FieldShared {
  /** How many characters. Default 6. */
  length?: number;
  value?: string;
  onChange?: (value: string) => void;
  /** The last character is in, typed, pasted or filled in by the phone: no button needed. */
  onDone?: (code: string) => void;
  /** digits (default) or letters and digits. */
  kind?: "digits" | "mixed";
  isReadOnly?: boolean;
  autoFocus?: boolean;
  className?: string;
  pieces?: Pieces<FieldPiece | "digit">;
}
/**
 * A code from a mail or an app, one box for each character. Pasting the whole code works, and phones offer it above
 * the keys.
 *
 * @example
 * <CodeInput label="Code from the mail" value={code} onChange={setCode} onDone={enter} />
 */
export function CodeInput(props: CodeInputProps) {
  const {
    length = 6,
    value,
    onChange,
    onDone,
    kind = "digits",
    isReadOnly,
    autoFocus,
    pieces,
  } = props;
  const say = useWords(enParts);
  const look = useLook("field", props.look, "box");
  return (
    <Field {...props}>
      <OTPField.Root
        data-k="code-input"
        length={length}
        value={value}
        onValueChange={(text) => onChange?.(text)}
        onValueComplete={(code) => onDone?.(code)}
        validationType={kind === "digits" ? "numeric" : "alphanumeric"}
        readOnly={isReadOnly}
        disabled={props.isDisabled}
      >
        {Array.from({ length }, (_, i) => (
          <OTPField.Input
            key={i}
            {...bit("code-digit", pieces?.digit)}
            data-look={look}
            autoFocus={autoFocus && i === 0}
            aria-label={say("code.digit", { n: i + 1, all: length })}
          />
        ))}
      </OTPField.Root>
    </Field>
  );
}
