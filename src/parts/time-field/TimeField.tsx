import { TextField, type TextFieldProps } from "../text-field/TextField";

export interface TimeFieldProps extends Omit<TextFieldProps, "type" | "min" | "max" | "step"> {
  /** "14:30", always in 24 hours; it is shown as the device writes times. */
  value?: string;
  min?: string;
  max?: string;
  /** Minutes between two times the arrows offer. Default 5. */
  step?: number;
}
/**
 * A time of day. It uses the clock of the device: on phones the wheel people know.
 *
 * @example
 * <TimeField label="Reminder at" value={time} onChange={setTime} step={15} />
 */
export function TimeField({ step = 5, ...rest }: TimeFieldProps) {
  return <TextField {...rest} type="time" step={step * 60} />;
}
