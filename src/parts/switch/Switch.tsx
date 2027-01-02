import { Switch as Base } from "@base-ui/react/switch";
import type { ReactNode } from "react";
import { bit, Bit, type Pieces } from "../../core/Bit";
import { CHOICE } from "../choice/choice";

export interface SwitchProps {
  label: ReactNode;
  /** For rows whose name already stands beside it. Screen readers still read it. */
  isLabelHidden?: boolean;
  hint?: ReactNode;
  value?: boolean;
  start?: boolean;
  onChange?: (value: boolean) => void;
  /** The switch stands behind the words, at the end of the row, as in settings. */
  isAtEnd?: boolean;
  isDisabled?: boolean;
  name?: string;
  className?: string;
  pieces?: Pieces<"root" | "track" | "knob" | "label" | "hint">;
}
/**
 * On or off, at once, without a button to save. For consent inside a form use `Checkbox`.
 *
 * @example
 * <Switch label="Quiet at night" hint="No sound between 22 and 7" value={quiet} onChange={setQuiet} />
 */
export function Switch({
  label,
  isLabelHidden,
  hint,
  value,
  start,
  onChange,
  isAtEnd,
  isDisabled,
  name,
  className,
  pieces,
}: SwitchProps) {
  return (
    <Bit
      as="label"
      k={CHOICE}
      className={className}
      data-end={isAtEnd || undefined}
      data-disabled={isDisabled || undefined}
      piece={pieces?.root}
    >
      <Base.Root
        {...bit("switch", pieces?.track)}
        checked={value}
        defaultChecked={start}
        onCheckedChange={(next) => onChange?.(next)}
        disabled={isDisabled}
        name={name}
      >
        <Base.Thumb {...bit("switch-knob", pieces?.knob)} />
      </Base.Root>
      <Bit
        as="span"
        k="choice-label"
        data-hidden={isLabelHidden || undefined}
        piece={pieces?.label}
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
