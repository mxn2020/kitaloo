import { type KeyboardEvent, useId, useRef, useState } from "react";
import { bit, Bit, type Pieces } from "../../core/Bit";
import { useValue } from "../../core/useValue";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { Input } from "@base-ui/react/input";
import { Field, FieldBox, type FieldPiece, type FieldShared } from "../field/Field";
import { IconClose } from "../icon/icons";

export interface TagsFieldProps extends FieldShared {
  value?: readonly string[];
  start?: readonly string[];
  onChange?: (tags: readonly string[]) => void;
  /** Words offered by the browser while typing. */
  suggestions?: readonly string[];
  /** At most so many. */
  most?: number;
  /** Changes or refuses what was typed: an empty answer is left out. */
  clean?: (words: string) => string;
  placeholder?: string;
  className?: string;
  pieces?: Pieces<FieldPiece | "tag">;
}
const NONE: readonly string[] = [];
/**
 * Several short words: tags, mail addresses, skills. Enter, comma or leaving the field adds one, pasting a list adds
 * all, Backspace takes the last one back.
 *
 * @example
 * <TagsField label="Skills" value={skills} onChange={setSkills} suggestions={known} />
 */
export function TagsField(props: TagsFieldProps) {
  const { value, start = NONE, onChange, suggestions, most = 50, placeholder, pieces } = props;
  const { clean = (words) => words.trim() } = props;
  const say = useWords(enParts);
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [tags, setTags] = useValue(value, start, onChange);
  const [typed, setTyped] = useState("");
  const add = (text: string) => {
    const fresh = text
      .split(/[,;\n]/)
      .map(clean)
      .filter(Boolean);
    const next = [...new Set([...tags, ...fresh])].slice(0, most);
    if (next.length !== tags.length) setTags(next);
    setTyped("");
  };
  const remove = (tag: string) => {
    setTags(tags.filter((one) => one !== tag));
    input.current?.focus();
  };
  const press = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    if ((event.key === "Enter" || event.key === ",") && typed.trim()) {
      event.preventDefault();
      add(typed);
    }
    const last = tags.at(-1);
    if (event.key === "Backspace" && !typed && last !== undefined) {
      event.preventDefault();
      setTags(tags.slice(0, -1));
      setTyped(last);
    }
  };
  return (
    <Field {...props} hint={props.hint ?? say("tags.hint")}>
      <FieldBox look={props.look} piece={pieces?.box} isTall>
        <span data-k="tags-list">
          {tags.map((tag) => (
            <Bit as="span" key={tag} k="tag" piece={pieces?.tag}>
              <span>{tag}</span>
              <button
                type="button"
                data-k="tag-remove"
                aria-label={say("remove", { name: tag })}
                disabled={props.isDisabled}
                onClick={() => remove(tag)}
              >
                <IconClose size="1em" />
              </button>
            </Bit>
          ))}
          <Input
            {...bit("field-input", pieces?.input)}
            ref={input}
            list={suggestions && id}
            value={typed}
            placeholder={tags.length ? undefined : placeholder}
            onValueChange={(text) => (/[,;\n]/.test(text) ? add(text) : setTyped(text))}
            onKeyDown={press}
            onBlur={() => typed.trim() && add(typed)}
            autoComplete="off"
          />
        </span>
        {suggestions && (
          <datalist id={id}>
            {suggestions
              .filter((one) => !tags.includes(one))
              .map((one) => (
                <option key={one} value={one} />
              ))}
          </datalist>
        )}
      </FieldBox>
    </Field>
  );
}
