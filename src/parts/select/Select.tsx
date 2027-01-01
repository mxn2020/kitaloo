import { Select as Base } from "@base-ui/react/select";
import type { ReactNode } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { useLook, usePortal } from "../../core/context";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { Field, type FieldPiece, type FieldShared } from "../field/Field";
import { IconCheck, IconSort } from "../icon/icons";
import { OPTION, PLACE, POPUP } from "../popup/popup";

/** One thing to choose from. */
export interface Option<V extends string = string> {
  value: V;
  label: string;
  /** A second line that helps to decide. */
  hint?: string;
  icon?: ReactNode;
  isDisabled?: boolean;
}
export interface SelectProps<V extends string = string> extends FieldShared {
  options: readonly Option<V>[];
  value?: V | null;
  start?: V;
  onChange?: (value: V) => void;
  placeholder?: string;
  /** An icon or words before the chosen one. */
  before?: ReactNode;
  className?: string;
  pieces?: Pieces<FieldPiece | "popup" | "option">;
}
/**
 * One out of a handful to about fifteen. Letters jump to the option. For two to four use `Segments`, for many
 * `Combobox`.
 *
 * @example
 * <Select label="Country" options={countries} value={country} onChange={setCountry} />
 */
export function Select<V extends string = string>(props: SelectProps<V>) {
  const { options, value, start, onChange, placeholder, before, pieces } = props;
  const say = useWords(enParts);
  const look = useLook("field", props.look, "box");
  const portal = usePortal();
  const labels = Object.fromEntries(options.map((one) => [one.value, one.label]));
  return (
    <Field {...props} isGroup>
      <Base.Root<V>
        items={labels as Record<V, string>}
        value={value}
        defaultValue={start}
        onValueChange={(next) => next !== null && onChange?.(next)}
        name={props.name}
        required={props.isRequired}
        disabled={props.isDisabled}
      >
        <Base.Trigger {...bit("field-box", pieces?.box)} data-look={look} data-select="">
          {before && <span data-k="field-before">{before}</span>}
          <Base.Value data-k="select-value" placeholder={placeholder ?? say("select.choose")} />
          <Base.Icon data-k="field-after">
            <IconSort />
          </Base.Icon>
        </Base.Trigger>
        <Base.Portal container={portal}>
          <Base.Positioner {...PLACE} alignItemWithTrigger={false} data-k="popup-place">
            <Base.Popup {...bit("select-popup", pieces?.popup)} {...POPUP}>
              <Base.List data-k="select-list">
                {options.map((one) => (
                  <Base.Item
                    key={one.value}
                    {...bit("select-option", pieces?.option)}
                    {...OPTION}
                    value={one.value}
                    disabled={one.isDisabled}
                  >
                    {one.icon}
                    <span data-option-text="">
                      <Base.ItemText>{one.label}</Base.ItemText>
                      {one.hint && <small>{one.hint}</small>}
                    </span>
                    <Base.ItemIndicator data-option-end="">
                      <IconCheck />
                    </Base.ItemIndicator>
                  </Base.Item>
                ))}
              </Base.List>
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </Field>
  );
}
