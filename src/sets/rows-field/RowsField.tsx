import { type CSSProperties, type ReactNode, useRef, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { Button } from "../../parts/button/Button";
import { Field } from "../../parts/field/Field";
import { IconButton } from "../../parts/icon-button/IconButton";
import { IconPlus, IconTrash } from "../../parts/icon/icons";
import { enRows } from "../../words/en/rows";
import { useWords } from "../../words/useWords";
import type { Bound, Faults } from "../form/useForm";

export interface RowsFieldProps<Row extends object> {
  /** What the rows are: "Articles". */
  label: string;
  isLabelHidden?: boolean;
  hint?: ReactNode;
  value: readonly Row[];
  onChange: (rows: readonly Row[]) => void;
  /** A new, empty row. */
  fresh: () => Row;
  /** Draws one row. `bind` ties a field to one value of it, as `form.bind` does. */
  children: (
    bind: <K extends keyof Row & string>(name: K) => Bound<Row[K]>,
    row: Row,
    n: number,
  ) => ReactNode;
  /** What is wrong in one row. It is shown as soon as `error` is set, each fault at its own field. */
  check?: (row: Row) => Faults<Row>;
  /** What is wrong with the rows as a whole; `form.bind` brings it. */
  error?: ReactNode;
  /** Columns side by side where there is room, as CSS writes them: "3fr 1fr 1fr". */
  widths?: string;
  /** What a row is called when it is read aloud or removed. Default "Row 2". */
  nameOf?: (row: Row, n: number) => string;
  addLabel?: string;
  /** So many rows always stay. Default 0. */
  least?: number;
  most?: number;
  name?: string;
  className?: string;
  pieces?: Pieces<"root" | "row" | "foot">;
}
/**
 * Is any row wrong? For `check` of `useForm`.
 *
 * @example
 * check: (v) => ({ lines: areRowsWrong(v.lines, checkLine) && "Look at the articles again" })
 */
export const areRowsWrong = <Row extends object>(
  rows: readonly Row[],
  check: (row: Row) => Faults<Row>,
): boolean => rows.some((row) => Object.values(check(row)).some(Boolean));

/**
 * Rows inside a form, as many as needed: the articles of an order, the children of a family, the prices of a service.
 * Each value has its own field and its own fault, and a row that was removed can be brought back.
 *
 * @example
 * <RowsField label="Articles" widths="3fr 1fr" fresh={() => ({ article: "", amount: 1 })} check={checkLine} {...form.bind("lines")}>
 *   {(bind) => <>
 *     <TextField label="Article" {...bind("article")} />
 *     <NumberField label="Amount" {...bind("amount")} />
 *   </>}
 * </RowsField>
 */
export function RowsField<Row extends object>(props: RowsFieldProps<Row>) {
  const { label, isLabelHidden, hint, value, onChange, fresh, children, check, error } = props;
  const { widths, addLabel, least = 0, most = Infinity, className, pieces } = props;
  const say = useWords(enRows);
  const root = useRef<HTMLDivElement>(null);
  /** What was removed, the last one at the end: each can be brought back. */
  const [lost, setLost] = useState<readonly { row: Row; at: number; name: string }[]>([]);
  const gone = lost.at(-1);
  // A row keeps its key while it is changed, so that the focus stays where one types.
  const keys = useRef({ of: new WeakMap<Row, number>(), last: 0 });
  const keyOf = (row: Row): number => {
    const { of } = keys.current;
    let key = of.get(row);
    if (key === undefined) of.set(row, (key = ++keys.current.last));
    return key;
  };
  const nameOf = (row: Row, i: number) =>
    props.nameOf?.(row, i + 1).trim() || say("rows.at", { n: i + 1 });
  const goTo = (what: string) =>
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(what)?.focus());
  const goToRow = (i: number) =>
    goTo(
      `:scope > [data-k="rows"] > :nth-child(${i + 1}) :is(input, textarea, button):not(:disabled, [data-k="number-step"])`,
    );
  const change = (row: Row, more: Partial<Row>) => {
    const next = { ...row, ...more };
    keys.current.of.set(next, keyOf(row));
    onChange(value.map((one) => (one === row ? next : one)));
  };
  const remove = (row: Row, at: number) => {
    setLost([...lost, { row, at, name: nameOf(row, at) }]);
    onChange(value.filter((one) => one !== row));
    goTo('[data-k="rows-foot"] button');
  };
  return (
    <Bit
      k="rows-field"
      data-wide=""
      ref={root}
      role="group"
      aria-label={label}
      className={className}
      style={widths ? ({ "--_widths": widths } as CSSProperties) : undefined}
      data-columns={widths ? "" : undefined}
      piece={pieces?.root}
    >
      {!isLabelHidden && <strong data-k="rows-label">{label}</strong>}
      {hint && <p data-k="rows-hint">{hint}</p>}
      <div data-k="rows">
        {value.map((row, i) => {
          const faults = error ? check?.(row) : undefined;
          const name = nameOf(row, i);
          return (
            <Bit key={keyOf(row)} k="rows-row" role="group" aria-label={name} piece={pieces?.row}>
              <div data-k="rows-cells">
                {children(
                  (key) => ({
                    name: key,
                    value: row[key],
                    onChange: (next) => change(row, { [key]: next } as unknown as Partial<Row>),
                    error: faults?.[key] || undefined,
                  }),
                  row,
                  i + 1,
                )}
              </div>
              {value.length > least && (
                <IconButton label={say("rows.remove", { name })} onClick={() => remove(row, i)}>
                  <IconTrash />
                </IconButton>
              )}
            </Bit>
          );
        })}
      </div>
      <Field error={error}>
        <Bit k="rows-foot" piece={pieces?.foot}>
          {gone && (
            <Button
              kind="quiet"
              onClick={() => {
                onChange(value.toSpliced(gone.at, 0, gone.row));
                setLost(lost.slice(0, -1));
                goToRow(Math.min(gone.at, value.length));
              }}
            >
              {say("rows.back")}
            </Button>
          )}
          {value.length < most && (
            <Button
              icon={<IconPlus />}
              onClick={() => {
                setLost([]);
                onChange([...value, fresh()]);
                goToRow(value.length);
              }}
            >
              {addLabel ?? say("rows.add")}
            </Button>
          )}
          <span data-k="rows-state" role="status">
            {gone && say("rows.gone", { name: gone.name })}
          </span>
        </Bit>
      </Field>
    </Bit>
  );
}
