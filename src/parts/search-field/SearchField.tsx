import { useValue } from "../../core/useValue";
import { enBasic } from "../../words/en/basic";
import { useWords } from "../../words/useWords";
import { IconButton } from "../icon-button/IconButton";
import { IconClose, IconSearch } from "../icon/icons";
import { TextField, type TextFieldProps } from "../text-field/TextField";

export interface SearchFieldProps extends Omit<TextFieldProps, "after" | "type"> {
  /** When Enter is pressed. Searching while typing goes through `onChange`. */
  onSearch?: (value: string) => void;
}
/**
 * A field to search with: a magnifier, a cross to empty it, Escape empties it too.
 *
 * @example
 * <SearchField label="Search invoices" value={words} onChange={setWords} />
 */
export function SearchField({
  label,
  isLabelHidden = true,
  value,
  start = "",
  onChange,
  onSearch,
  onKeyDown,
  ...rest
}: SearchFieldProps) {
  const say = useWords(enBasic);
  const [text, setText] = useValue(value, start, onChange);
  const name = label ?? say("search.label");
  return (
    <TextField
      placeholder={typeof name === "string" ? name : undefined}
      autoComplete="off"
      enterKeyHint="search"
      before={<IconSearch />}
      {...rest}
      role="searchbox"
      label={name}
      isLabelHidden={isLabelHidden}
      value={text}
      onChange={setText}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key === "Enter" && onSearch) onSearch(text);
        if (event.key !== "Escape" || !text) return;
        // Only empties the field; a window around it stays open.
        event.stopPropagation();
        setText("");
      }}
      after={
        text && (
          <IconButton
            label={say("clear")}
            size="small"
            look="solid"
            onClick={(event) => {
              setText("");
              const box = event.currentTarget.closest('[data-k="field-box"]');
              box?.querySelector("input")?.focus();
            }}
          >
            <IconClose />
          </IconButton>
        )
      }
    />
  );
}
