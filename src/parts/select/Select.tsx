import { Field as Base } from "@base-ui/react/field";
import { type KeyboardEvent, type ReactNode, useId, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useLook } from "../../core/context";
import { useValue } from "../../core/useValue";
import { enBasic } from "../../words/en/basic";
import { useWords } from "../../words/useWords";
import { Field, type FieldPiece, type FieldShared } from "../field/Field";
import { IconSort } from "../icon/icons";
import { isLetter, useLetters } from "../popup/letters";
import { byKey, type Option, Options, step } from "../popup/Options";
import { Pop } from "../popup/Pop";
import { useOpener } from "../popup/useOpener";

export type { Option } from "../popup/Options";
export interface SelectProps<V extends string = string> extends FieldShared {
  options: readonly Option<V>[];
  value?: V | null;
  start?: V;
  onChange?: (value: V) => void;
  placeholder?: string;
  /** An icon or words before the chosen one. */
  before?: ReactNode;
  /** For browsers that fill in forms: "country". Needs a `name`. */
  autoComplete?: string;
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
  const { options, placeholder, before, pieces, name, isRequired, isDisabled, onChange } = props;
  const { autoComplete } = props;
  const say = useWords(enBasic);
  const look = useLook("field", props.look, "box");
  const id = useId();
  const opener = useOpener();
  const letters = useLetters();
  const [value, setValue] = useValue<V | null>(props.value, props.start ?? null, (next) => {
    if (next !== null) onChange?.(next);
  });
  const chosenAt = options.findIndex((one) => one.value === value);
  const [row, setRow] = useState<{ at: number; isFollowed: boolean } | null>(null);
  const isOpen = opener.anchor !== null;
  const at = row?.at ?? chosenAt;
  const close = () => {
    opener.close();
    setRow(null);
  };
  const choose = (i: number) => {
    const one = options[i];
    close();
    if (one && !one.isDisabled && one.value !== value) setValue(one.value);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const { key } = event;
    const isSpace = key === " " && !letters.isTyping();
    const from = isOpen ? at : chosenAt;
    const go = (to: number) => {
      if (!isOpen) opener.open(event.currentTarget, true);
      setRow({ at: to, isFollowed: true });
    };
    if (key === "Tab") return close();
    if (isOpen && key === "Escape") {
      // Only this list, not the window around it.
      event.stopPropagation();
      close();
    } else if (isOpen && (key === "Enter" || isSpace)) choose(at);
    else if (key === "Enter" || isSpace) go(from < 0 ? step(options, -1, 1) : from);
    else if (isLetter(event)) {
      const names = options.map((one) => (one.isDisabled ? "" : one.label));
      const found = letters.find(key, names, from);
      go(found >= 0 ? found : from);
    } else {
      const to = byKey(options, from, key, isOpen);
      if (to === null) return;
      go(to);
    }
    event.preventDefault();
  };
  return (
    <Field {...props} isGroup>
      <Base.Control
        render={(control) => (
          <Bit
            {...onlyButton(control)}
            as="button"
            type="button"
            k="field-box"
            piece={pieces?.box}
            role="combobox"
            data-look={look}
            data-select=""
            data-popup-open={isOpen ? "" : undefined}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-controls={isOpen ? id : undefined}
            aria-activedescendant={isOpen && at >= 0 ? `${id}-${at}` : undefined}
            aria-required={isRequired || undefined}
            {...opener.press}
            onKeyDown={onKeyDown}
          >
            {before && <span data-k="field-before">{before}</span>}
            <span data-k="select-value" data-placeholder={chosenAt < 0 ? "" : undefined}>
              {options[chosenAt]?.label ?? placeholder ?? say("select.choose")}
            </span>
            <span data-k="field-after">
              <IconSort />
            </span>
          </Bit>
        )}
      />
      {opener.anchor && (
        <Pop
          k="select-popup"
          piece={pieces?.popup}
          anchor={opener.anchor}
          onLeave={close}
          onMouseDown={(event) => event.preventDefault()}
        >
          <Options
            {...{ id, options, at, isHeld: opener.isHeld }}
            k="select"
            label={typeof props.label === "string" ? props.label : undefined}
            chosen={value}
            isFollowed={row?.isFollowed ?? true}
            onAt={(i) => setRow({ at: i, isFollowed: false })}
            onChoose={choose}
            piece={pieces?.option}
          />
        </Pop>
      )}
      {(name || isRequired) && (
        // For forms, and for browsers that fill them in: the same choice as a plain list nobody sees.
        <select
          data-k="select-plain"
          {...{ name, autoComplete }}
          aria-hidden="true"
          tabIndex={-1}
          required={isRequired}
          disabled={isDisabled}
          value={value ?? ""}
          onFocus={(event) =>
            event.currentTarget.parentElement?.querySelector<HTMLElement>("[data-select]")?.focus()
          }
          onChange={(event) => choose(options.findIndex((one) => one.value === event.target.value))}
        >
          <option value="" />
          {options.map((one) => (
            <option key={one.value} value={one.value} disabled={one.isDisabled}>
              {one.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
/** The frame is a button here: what only an input understands stays away from it. */
function onlyButton(control: object): object {
  const {
    value: _,
    defaultValue: __,
    onChange: ___,
    name: ____,
    ...rest
  } = control as Record<string, unknown>;
  return rest;
}
