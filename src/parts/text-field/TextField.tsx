import { Input } from "@base-ui/react/input";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { Field, FieldBox, type FieldPiece, type FieldShared } from "../field/Field";

type Native = Omit<
  ComponentPropsWithRef<"input">,
  "value" | "defaultValue" | "onChange" | "size" | "name" | "disabled" | "required"
>;
export interface TextFieldProps extends Native, FieldShared {
  value?: string;
  /** For a field that holds its value itself. */
  start?: string;
  /** Gets the text, not the event. */
  onChange?: (value: string) => void;
  before?: ReactNode;
  after?: ReactNode;
  pieces?: Pieces<FieldPiece>;
}
/**
 * One line of text with its label, hint and error. `type="email"`, `inputMode` and `autoComplete` go through to the
 * input, so phones show the right keys and password managers help.
 *
 * @example
 * <TextField label="Company" autoComplete="organization" value={name} onChange={setName} />
 */
export function TextField({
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
  start,
  onChange,
  before,
  after,
  pieces,
  className,
  ...rest
}: TextFieldProps) {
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
      <FieldBox look={look} before={before} after={after} piece={pieces?.box}>
        <Input
          {...rest}
          {...bit("field-input", pieces?.input)}
          required={isRequired}
          value={value}
          defaultValue={start}
          onValueChange={(text) => onChange?.(text)}
        />
      </FieldBox>
    </Field>
  );
}
