import { useState } from "react";
import { trouble } from "../../core/save";
import { IconPencil } from "../../parts/icon/icons";
import { enDesk } from "../../words/en/desk";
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
  const say = useWords(enDesk);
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
