import { Field as Base } from "@base-ui/react/field";
import { type KeyboardEvent, useId, useRef, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useValue } from "../../core/useValue";
import { enBasic } from "../../words/en/basic";
import { useWords } from "../../words/useWords";
import { Field, FieldBox, type FieldPiece, type FieldShared } from "../field/Field";
import { IconClose, IconPlus, IconSort } from "../icon/icons";
import { plain } from "../popup/letters";
import { byKey, type Option, Options, step } from "../popup/Options";
import { Pop } from "../popup/Pop";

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
  const { options, placeholder, onAdd, onType, pieces, name, isRequired, isDisabled } = props;
  const say = useWords(enBasic);
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useValue<string | null>(
    props.value,
    props.start ?? null,
    props.onChange,
  );
  const [isOpen, setIsOpen] = useState(false);
  /** What is being typed; null: the field shows what is chosen. */
  const [typed, setTyped] = useState<string | null>(null);
  const [row, setRow] = useState({ at: -1, isFollowed: true });
  const words = (typed ?? "").trim();
  const chosen = options.find((one) => one.value === value);
  const found = words ? options.filter((one) => fits(one, words)) : options;
  const isNew = onAdd && words && !options.some((one) => plain(one.label) === plain(words));
  const rows: readonly Option[] = isNew
    ? [...found, { value: ADD, label: say("options.add", { name: words }), icon: <IconPlus /> }]
    : found;
  const at = Math.min(row.at, rows.length - 1);
  const open = (to = rows.findIndex((one) => one.value === value)) => {
    setRow({ at: to, isFollowed: true });
    setIsOpen(true);
  };
  const close = () => {
    setIsOpen(false);
    setTyped(null);
  };
  const type = (text: string) => {
    setTyped(text);
    onType?.(text);
    if (!text && value !== null) setValue(null);
    const next = options.filter((one) => fits(one, text));
    open(text.trim() ? Math.max(0, step(next, -1, 1)) : -1);
  };
  const choose = (i: number) => {
    const one = rows[i];
    if (!one || one.isDisabled) return;
    close();
    if (one.value === ADD) onAdd?.(words);
    else if (one.value !== value) setValue(one.value);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const { key } = event;
    // While an input method still puts a sign together, all keys belong to it.
    if (event.nativeEvent.isComposing) return;
    if (isOpen && key === "Escape") {
      event.stopPropagation();
      close();
    } else if (isOpen && key === "Enter" && at >= 0) choose(at);
    else if (key === "Home" || key === "End") return;
    else {
      const to = byKey(rows, at, key, isOpen);
      if (to === null) return;
      if (isOpen) setRow({ at: to, isFollowed: true });
      else open();
    }
    event.preventDefault();
  };
  const press = (work: () => void) => ({
    type: "button" as const,
    tabIndex: -1,
    "data-k": "combobox-button",
    disabled: isDisabled,
    // The focus stays in the field, and with it the keys of a phone.
    onMouseDown: (event: { preventDefault: () => void }) => event.preventDefault(),
    onClick: () => {
      input.current?.focus();
      work();
    },
  });
  const isFilled = Boolean(typed ?? chosen);
  return (
    <Field {...props}>
      <FieldBox
        look={props.look}
        piece={pieces?.box}
        after={
          <>
            {isFilled && (
              <button {...press(() => type(""))} aria-label={say("clear")}>
                <IconClose />
              </button>
            )}
            <button
              {...press(() => (isOpen ? close() : open()))}
              aria-label={say("select.choose")}
              aria-expanded={isOpen}
            >
              <IconSort />
            </button>
          </>
        }
      >
        <Base.Control
          ref={input}
          value={typed ?? chosen?.label ?? ""}
          onValueChange={type}
          render={(control) => (
            <Bit {...noName(control)} as="input" k="field-input" piece={pieces?.input} />
          )}
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={isOpen ? id : undefined}
          aria-activedescendant={isOpen && at >= 0 ? `${id}-${at}` : undefined}
          placeholder={placeholder ?? say("select.choose")}
          required={isRequired}
          onKeyDown={onKeyDown}
          onClick={() => !isOpen && open()}
          onBlur={close}
        />
        {name && <input type="hidden" {...{ name }} value={value ?? ""} disabled={isDisabled} />}
      </FieldBox>
      {isOpen && input.current && (
        <Pop
          k="combobox-popup"
          piece={pieces?.popup}
          anchor={input.current.closest('[data-k="field-box"]') ?? input.current}
          onLeave={close}
          onMouseDown={(event) => event.preventDefault()}
        >
          {!rows.length && (
            <div data-popup-note="" role="status">
              {say("options.none")}
            </div>
          )}
          <Options
            {...{ id, at }}
            options={rows}
            k="combobox"
            label={typeof props.label === "string" ? props.label : undefined}
            chosen={value}
            isFollowed={row.isFollowed}
            onAt={(i) => setRow({ at: i, isFollowed: false })}
            onChoose={choose}
            piece={pieces?.option}
          />
        </Pop>
      )}
    </Field>
  );
}
/** A form gets the value from the hidden input, not the words people see. */
const noName = (control: object): object => ({ ...control, name: undefined });
/** Every typed word must be somewhere in label or hint; accents do not matter. */
export const fits = (one: { label: string; hint?: string }, query: string): boolean => {
  const text = plain(`${one.label} ${one.hint ?? ""}`);
  return plain(query)
    .split(/\s+/)
    .every((word) => text.includes(word));
};
