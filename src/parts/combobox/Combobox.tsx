import { Combobox as Base } from "@base-ui/react/combobox";
import { useState } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { useLook, usePortal } from "../../core/context";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { Field, type FieldPiece, type FieldShared } from "../field/Field";
import { IconCheck, IconClose, IconPlus, IconSort } from "../icon/icons";
import { OPTION, PLACE, POPUP } from "../popup/popup";
import type { Option } from "../select/Select";

export interface ComboboxProps extends FieldShared {
  options: readonly Option[];
  value?: string | null;
  start?: string;
  /** null when it was emptied. */
  onChange?: (value: string | null) => void;
  placeholder?: string;
  /** Lets people add what is not in the list; gets what they typed. */
  onAdd?: (words: string) => void;
  /** Each typed letter, for lists that come from a server. */
  onType?: (words: string) => void;
  className?: string;
  pieces?: Pieces<FieldPiece | "popup" | "option">;
}
const ADD = "\u0000add";
/**
 * One out of many: type a few letters, choose with the arrows. Finds words anywhere in the label.
 *
 * @example
 * <Combobox label="Customer" options={customers} value={id} onChange={setId} onAdd={createCustomer} />
 */
export function Combobox(props: ComboboxProps) {
  const { options, value, start, onChange, placeholder, onAdd, onType, pieces } = props;
  const say = useWords(enParts);
  const look = useLook("field", props.look, "box");
  const portal = usePortal();
  const [typed, setTyped] = useState("");
  const words = typed.trim();
  const isNew = onAdd && words && !options.some((one) => same(one.label, words));
  const items: readonly Option[] = isNew
    ? [...options, { value: ADD, label: say("options.add", { name: words }) }]
    : options;
  const find = (wanted: string | null | undefined) =>
    wanted == null ? wanted : (options.find((one) => one.value === wanted) ?? null);
  return (
    <Field {...props}>
      <Base.Root<Option>
        items={items}
        value={find(value)}
        defaultValue={find(start)}
        isItemEqualToValue={(one, two) => one.value === two.value}
        itemToStringLabel={(one) => one.label}
        filter={(one, query) => one.value === ADD || fits(one, query)}
        onInputValueChange={(text, { reason }) => {
          if (reason !== "input-change" && reason !== "input-clear") return setTyped("");
          setTyped(text);
          onType?.(text);
        }}
        onValueChange={(one) => {
          if (one?.value === ADD) onAdd?.(words);
          else onChange?.(one?.value ?? null);
        }}
        name={props.name}
        required={props.isRequired}
        disabled={props.isDisabled}
        autoHighlight
      >
        <Base.InputGroup {...bit("field-box", pieces?.box)} data-look={look}>
          <Base.Input
            {...bit("field-input", pieces?.input)}
            placeholder={placeholder ?? say("select.choose")}
          />
          <span data-k="field-after">
            <Base.Clear data-k="combobox-button" aria-label={say("clear")}>
              <IconClose />
            </Base.Clear>
            <Base.Trigger data-k="combobox-button" aria-label={say("select.choose")}>
              <IconSort />
            </Base.Trigger>
          </span>
        </Base.InputGroup>
        <Base.Portal container={portal}>
          <Base.Positioner {...PLACE} data-k="popup-place">
            <Base.Popup {...bit("combobox-popup", pieces?.popup)} {...POPUP}>
              <Base.Empty data-popup-note="">{say("options.none")}</Base.Empty>
              <Base.List data-k="combobox-list">
                {(one: Option) => (
                  <Base.Item
                    key={one.value}
                    {...bit("combobox-option", pieces?.option)}
                    {...OPTION}
                    value={one}
                    disabled={one.isDisabled}
                  >
                    {one.value === ADD ? <IconPlus /> : one.icon}
                    <span data-option-text="">
                      {one.label}
                      {one.hint && <small>{one.hint}</small>}
                    </span>
                    <Base.ItemIndicator data-option-end="">
                      <IconCheck />
                    </Base.ItemIndicator>
                  </Base.Item>
                )}
              </Base.List>
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </Field>
  );
}
const plain = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase().trim();
const same = (one: string, two: string) => plain(one) === plain(two);
/** Every typed word must be somewhere in label or hint; accents do not matter. */
export const fits = (one: { label: string; hint?: string }, query: string): boolean => {
  const text = plain(`${one.label} ${one.hint ?? ""}`);
  return plain(query)
    .split(/\s+/)
    .every((word) => text.includes(word));
};
