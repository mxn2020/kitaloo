import { Checkbox as Base } from "@base-ui/react/checkbox";
import type { ReactNode } from "react";
import { bit, Bit, type Pieces } from "../../core/Bit";
import { CHOICE } from "../choice/choice";
import { IconCheck, IconMinus } from "../icon/icons";

export interface CheckboxProps {
  /** What one agrees to or chooses. */
  label: ReactNode;
  /** The label is only for screen readers, as in a table. */
  isLabelHidden?: boolean;
  hint?: ReactNode;
  value?: boolean;
  start?: boolean;
  onChange?: (value: boolean) => void;
  /** Some of the things below are chosen, not all. */
  isPartly?: boolean;
  isDisabled?: boolean;
  isRequired?: boolean;
  name?: string;
  className?: string;
  pieces?: Pieces<"root" | "box" | "label" | "hint">;
}
/**
 * Yes or no that counts once the form is sent. For something that happens at once use `Switch`.
 *
 * @example
 * <Checkbox label="Send me the invoice by mail" value={byMail} onChange={setByMail} />
 */
export function Checkbox({
  label,
  isLabelHidden,
  hint,
  value,
  start,
  onChange,
  isPartly,
  isDisabled,
  isRequired,
  name,
  className,
  pieces,
}: CheckboxProps) {
  return (
    <Bit
      as="label"
      k={CHOICE}
      className={className}
      piece={pieces?.root}
      data-disabled={isDisabled || undefined}
    >
      <Base.Root
        {...bit("checkbox", pieces?.box)}
        checked={value}
        defaultChecked={start}
        onCheckedChange={(next) => onChange?.(next)}
        indeterminate={isPartly}
        disabled={isDisabled}
        required={isRequired}
        name={name}
      >
        <Base.Indicator data-k="checkbox-mark">
          {isPartly ? <IconMinus size="100%" /> : <IconCheck size="100%" />}
        </Base.Indicator>
      </Base.Root>
      <Bit
        as="span"
        k="choice-label"
        piece={pieces?.label}
        data-hidden={isLabelHidden || undefined}
      >
        {label}
        {hint && (
          <Bit as="small" k="choice-hint" piece={pieces?.hint}>
            {hint}
          </Bit>
        )}
      </Bit>
    </Bit>
  );
}
