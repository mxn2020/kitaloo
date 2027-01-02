import { type MouseEvent, useState } from "react";
import { trouble } from "../../core/save";
import { IconPencil } from "../../parts/icon/icons";
import { enTable } from "../../words/en/table";
import { useWords } from "../../words/useWords";
import { type Column, writeCell } from "./columns";

interface EditCellProps<Row> {
  row: Row;
  column: Column<Row>;
  name: string;
  language: string;
}
/** A cell that turns into a field. Enter saves, Escape puts the old value back, leaving saves too. */
export function EditCell<Row>({ row, column, name, language }: EditCellProps<Row>) {
  const say = useWords(enTable);
  const [text, setText] = useState<string | null>(null);
  const [fault, setFault] = useState<string>();
  const value = column.get(row);
  const label = say("table.edit", { column: column.label, name });
  const save = async () => {
    if (text === null) return;
    if (text === String(value ?? "")) return setText(null);
    const wrong = await trouble(() => column.onEdit?.(row, text), say("form.failed"));
    setFault(wrong);
    if (!wrong) setText(null);
  };
  if (text === null)
    return (
      <button
        type="button"
        data-k="table-edit"
        aria-label={`${label}: ${writeCell(value, language, column.format)}`}
        onClick={() => {
          setFault(undefined);
          setText(String(value ?? ""));
        }}
      >
        <span>{column.show ? column.show(row) : writeCell(value, language, column.format)}</span>
        <IconPencil size="1em" />
      </button>
    );
  return (
    <span data-k="table-editing">
      <input
        autoFocus
        aria-label={label}
        aria-invalid={Boolean(fault)}
        value={text}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => setText(event.target.value)}
        onBlur={() => void save()}
        onKeyDown={(event) => {
          if (event.key === "Enter") void save();
          if (event.key !== "Escape") return;
          event.stopPropagation();
          setFault(undefined);
          setText(null);
        }}
      />
      {fault && <small role="alert">{fault}</small>}
    </span>
  );
}

/**
 * A press anywhere in a row does what its first cell does. Not on something in it that acts by itself, and not at the
 * end of marking text. The focus goes along, so that it finds its way back to the row.
 */
export const openRow = ({ target, currentTarget }: MouseEvent<HTMLElement>): void => {
  const near = (target as Element).closest(
    "tr, a, button, input, select, textarea, label, [tabindex], [data-slim]",
  );
  if (near !== currentTarget || getSelection()?.toString()) return;
  const button = currentTarget.querySelector<HTMLElement>('[data-k="table-open"]');
  button?.focus({ preventScroll: true });
  button?.click();
};

/** The buttons for chosen rows go away with the choice: the focus moves to the boxes instead of getting lost. */
export const keepFocus = (): void => {
  const bar = document.activeElement?.closest('[data-k="table-bar"]');
  const boxes = bar?.parentElement?.querySelectorAll<HTMLElement>(
    '[data-k="table"] [role="checkbox"]',
  );
  [...(boxes ?? [])].find((one) => one.offsetParent)?.focus();
};
