import { type ReactNode, useMemo, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useKit, useLook } from "../../core/context";
import { parted } from "../../core/split";
import { useValue } from "../../core/useValue";
import { Button } from "../../parts/button/Button";
import { Checkbox } from "../../parts/checkbox/Checkbox";
import { IconButton } from "../../parts/icon-button/IconButton";
import {
  IconArrowDown,
  IconArrowUp,
  IconDots,
  IconDownload,
  IconSort,
} from "../../parts/icon/icons";
import { Menu } from "../../parts/menu/Menu";
import type { MenuItem } from "../../parts/menu/items";
import { Pages } from "../../parts/pages/Pages";
import { Skeleton } from "../../parts/skeleton/Skeleton";
import type { PartLooks } from "../../theme/types";
import { enTable } from "../../words/en/table";
import { useWords } from "../../words/useWords";
import { EditCell, keepFocus, openRow } from "./Cell";
import { type Column, download, type Sorting, sortRows, toCsv, writeCell } from "./columns";

export interface DataTableProps<Row> {
  /** What the table shows; read aloud, and seen when `isLabelShown`. */
  label: string;
  isLabelShown?: boolean;
  rows: readonly Row[];
  columns: readonly Column<Row>[];
  /** The id of a row. */
  idOf: (row: Row) => string;
  /** The name of a row in words, for screen readers and as the title of a card. Default: the first column. */
  nameOf?: (row: Row) => string;
  look?: PartLooks["table"];
  sorting?: Sorting | null;
  onSort?: (sorting: Sorting | null) => void;
  /** Shows boxes to choose rows, and these buttons once some are chosen. */
  bulk?: (chosen: readonly Row[], done: () => void) => ReactNode;
  /** The menu at the end of each row. */
  actions?: (row: Row) => readonly MenuItem[];
  /** Opens a row: a press anywhere in it, and for keys a button in its first cell. */
  onOpen?: (row: Row) => void;
  /** Rows on one page. Left out, all are shown. */
  pageSize?: number;
  /** The page, when the app holds it: in the address, or for the way back from a row. */
  page?: number;
  onPage?: (page: number) => void;
  /** A file name: then the table can be downloaded as CSV, all rows or the chosen ones. */
  exportAs?: string;
  /** In place of "200 rows": your own words, or null for nothing. */
  count?: ReactNode;
  /** While the first rows are on their way. */
  isLoading?: boolean;
  /** Shown when there are no rows. */
  empty?: ReactNode;
  className?: string;
  pieces?: Pieces<"root" | "bar" | "table" | "row" | "cell">;
}
/**
 * Rows and columns with sorting, choosing, editing in place, pages and a CSV file. In a narrow place, or with the look
 * "cards", each row becomes a sheet with its labels: nobody scrolls sideways on a phone.
 *
 * @example
 * <DataTable label="Invoices" rows={invoices} idOf={(one) => one.id} exportAs="invoices.csv" columns={[
 *   { key: "customer", label: "Customer", get: (one) => one.customer },
 *   { key: "sum", label: "Amount", align: "end", get: (one) => one.sum },
 * ]} />
 */
export function DataTable<Row>(props: DataTableProps<Row>) {
  const { label, isLabelShown, rows, columns, idOf, bulk, actions, onOpen, pageSize } = props;
  const { exportAs, isLoading, empty, className, pieces } = props;
  const say = useWords(enTable);
  const { language } = useKit();
  const look = useLook("table", props.look, "lines");
  const [sorting, setSorting] = useValue(props.sorting, null, props.onSort);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [page, setPage] = useValue(props.page, 1, props.onPage);
  const first = columns[0];
  const nameOf =
    props.nameOf ??
    ((row: Row) => (first ? writeCell(first.get(row), language, first.format) : ""));
  const sorted = useMemo(
    () => sortRows(rows, columns, sorting, language),
    [rows, columns, sorting, language],
  );
  const pages = pageSize ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1;
  const at = Math.min(page, pages);
  const shown = pageSize ? sorted.slice((at - 1) * pageSize, at * pageSize) : sorted;
  // Only rows that are still there count: filters and deleting take the others away.
  const chosen = sorted.filter((row) => picked.has(idOf(row)));
  const clear = () => {
    keepFocus();
    setPicked(new Set());
  };
  const pick = (ids: readonly string[], isOn: boolean) => {
    const next = new Set(picked);
    for (const id of ids)
      if (isOn) next.add(id);
      else next.delete(id);
    setPicked(next);
  };
  const turn = ({ key }: Column<Row>) => {
    if (sorting?.key !== key) setSorting({ key, isDown: false });
    else setSorting(sorting.isDown ? null : { key, isDown: true });
  };
  const sortable = columns.filter((one) => one.canSort !== false);
  const isAll = shown.length > 0 && shown.every((row) => picked.has(idOf(row)));
  const save = () =>
    exportAs && download(exportAs, toCsv(chosen.length ? chosen : sorted, columns, language));
  const cellOf = (row: Row, column: Column<Row>, i: number) => {
    if (column.onEdit) return <EditCell {...{ row, column, language }} name={nameOf(row)} />;
    const words = column.show
      ? column.show(row)
      : writeCell(column.get(row), language, column.format);
    // A long word is parted with a hyphen, not just anywhere.
    const isLong = typeof words === "string" && /\p{L}{13}/u.test(words);
    const inside = isLong ? <span>{parted(words)}</span> : words;
    if (i > 0 || !onOpen) return inside;
    return (
      <button type="button" data-k="table-open" onClick={() => onOpen(row)}>
        {inside}
      </button>
    );
  };
  return (
    <Bit
      k="data-table"
      data-look={look}
      className={className}
      piece={pieces?.root}
      aria-busy={isLoading}
    >
      <Bit
        k="table-bar"
        piece={pieces?.bar}
        data-chosen={chosen.length > 0 || undefined}
        data-bare={(props.count === null && !isLabelShown && !exportAs && !bulk) || undefined}
      >
        {chosen.length > 0 && bulk ? (
          <>
            <strong role="status">{say("table.chosen", { n: chosen.length })}</strong>
            {bulk(chosen, clear)}
            <Button size="small" kind="quiet" onClick={clear}>
              {say("table.none")}
            </Button>
          </>
        ) : (
          <>
            {isLabelShown && <strong data-k="table-label">{label}</strong>}
            {props.count !== null && (
              <span data-k="table-count">
                {props.count ?? say("table.rows", { n: rows.length })}
              </span>
            )}
          </>
        )}
        {sortable.length > 0 && (
          <Menu
            align="end"
            trigger={
              <Button size="small" kind="quiet" icon={<IconSort />} data-table-sort="">
                {say("table.sort")}
              </Button>
            }
            items={sortable.map((one) => ({
              label: one.label,
              isOn: sorting?.key === one.key,
              hint:
                sorting?.key === one.key
                  ? say(sorting.isDown ? "table.down" : "table.up")
                  : undefined,
              onChoose: () => turn(one),
            }))}
          />
        )}
        {exportAs && (
          <Button size="small" kind="quiet" icon={<IconDownload />} onClick={save}>
            {say("table.export")}
          </Button>
        )}
      </Bit>
      <Bit as="table" k="table" aria-label={label} piece={pieces?.table}>
        <thead>
          <tr>
            {bulk && (
              <th data-slim="">
                <Checkbox
                  label={say(pages > 1 ? "table.page" : "table.all")}
                  isLabelHidden
                  value={isAll}
                  isPartly={!isAll && chosen.length > 0}
                  onChange={(isOn) => pick(shown.map(idOf), isOn)}
                />
              </th>
            )}
            {columns.map((one) => {
              const isHere = sorting?.key === one.key;
              const Arrow = !isHere ? IconSort : sorting.isDown ? IconArrowDown : IconArrowUp;
              return (
                <th
                  key={one.key}
                  scope="col"
                  data-align={one.align}
                  data-weight={one.weight}
                  style={{ width: one.width }}
                  aria-sort={isHere ? (sorting.isDown ? "descending" : "ascending") : undefined}
                >
                  {one.canSort === false ? (
                    one.label
                  ) : (
                    <button
                      type="button"
                      data-k="table-sort"
                      data-on={isHere || undefined}
                      onClick={() => turn(one)}
                    >
                      {one.label}
                      <Arrow size="1em" />
                    </button>
                  )}
                </th>
              );
            })}
            {actions && <td data-slim="" />}
          </tr>
        </thead>
        <tbody>
          {isLoading && !rows.length
            ? [0, 1, 2, 3].map((i) => (
                <tr key={i} data-k="table-row">
                  {columns.map((one) => (
                    <td key={one.key} data-k="table-cell">
                      <Skeleton />
                    </td>
                  ))}
                </tr>
              ))
            : shown.map((row) => {
                const id = idOf(row);
                const name = nameOf(row);
                return (
                  <Bit
                    as="tr"
                    key={id}
                    k="table-row"
                    data-on={picked.has(id) || undefined}
                    onClick={onOpen && openRow}
                    piece={pieces?.row}
                  >
                    {bulk && (
                      <td data-slim="" data-pick="">
                        <Checkbox
                          label={say("table.row", { name })}
                          isLabelHidden
                          value={picked.has(id)}
                          onChange={(isOn) => pick([id], isOn)}
                        />
                      </td>
                    )}
                    {columns.map((one, i) => (
                      <Bit
                        as="td"
                        key={one.key}
                        k="table-cell"
                        data-align={one.align}
                        data-weight={one.weight}
                        data-first={i === 0 || undefined}
                        data-label={one.label}
                        piece={pieces?.cell}
                      >
                        {cellOf(row, one, i)}
                      </Bit>
                    ))}
                    {actions && (
                      <td data-slim="" data-menu="">
                        <Menu
                          align="end"
                          items={actions(row)}
                          trigger={
                            <IconButton label={say("table.actions", { name })} size="small">
                              <IconDots />
                            </IconButton>
                          }
                        />
                      </td>
                    )}
                  </Bit>
                );
              })}
        </tbody>
      </Bit>
      {!isLoading && !rows.length && (empty ?? <p data-k="table-empty">{say("table.empty")}</p>)}
      <Pages page={at} all={pages} onChange={setPage} />
    </Bit>
  );
}
