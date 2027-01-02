import type { ReactNode } from "react";
import { isDay, sayDay } from "../../parts/date-field/days";

/** What a cell holds, for sorting, editing and the CSV file. */
export type CellValue = string | number | boolean | Date | null | undefined;
export interface Column<Row> {
  key: string;
  label: string;
  /** The value behind the cell. A day may be a Date or, without any clock, "2027-03-09" as `DateField` gives it. */
  get: (row: Row) => CellValue;
  /** How it is drawn. Default: the value, written as the language writes it. */
  show?: (row: Row) => ReactNode;
  /** Numbers stand at the end, so that their digits line up. */
  align?: "start" | "end";
  /** How numbers and days are written: `{ style: "currency", currency: "EUR" }`, `{ dateStyle: "short", timeStyle: "short" }`. */
  format?: Intl.NumberFormatOptions | Intl.DateTimeFormatOptions;
  /** Any CSS length. */
  width?: string;
  canSort?: boolean;
  /** Makes the cell editable: a double click or Enter opens it. What it throws is shown, and the old value stays. */
  onEdit?: (row: Row, text: string) => void | Promise<void>;
  /** less: the first to go when there is little room. */
  weight?: "normal" | "less";
}
export interface Sorting {
  key: string;
  isDown: boolean;
}

/** Sorts like people do: numbers by size, words by the language's alphabet, "Item 2" before "Item 10", empty last. */
export function sortRows<Row>(
  rows: readonly Row[],
  columns: readonly Column<Row>[],
  sorting: Sorting | null,
  language: string,
): readonly Row[] {
  const column = sorting && columns.find((one) => one.key === sorting.key);
  if (!column) return rows;
  const order = new Intl.Collator(language, { numeric: true, sensitivity: "base" });
  const way = sorting.isDown ? -1 : 1;
  const isEmpty = (value: CellValue) => value === null || value === undefined || value === "";
  return [...rows].sort((a, b) => {
    const one = column.get(a);
    const two = column.get(b);
    if (isEmpty(one) || isEmpty(two)) return Number(isEmpty(one)) - Number(isEmpty(two));
    if (typeof one === "string" && typeof two === "string") return way * order.compare(one, two);
    return way * (Number(one) - Number(two));
  });
}
export function writeCell(
  value: CellValue,
  language: string,
  format?: Column<never>["format"],
): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date)
    return value.toLocaleString(
      language,
      (format as Intl.DateTimeFormatOptions) ?? { dateStyle: "medium" },
    );
  if (format && typeof value === "string" && isDay(value))
    return sayDay(value, language, format as Intl.DateTimeFormatOptions);
  return typeof value === "number"
    ? value.toLocaleString(language, format as Intl.NumberFormatOptions)
    : String(value);
}
const two = (n: number) => String(n).padStart(2, "0");
/** The day where one is, not in Greenwich; with the time, if there is one. */
const stamp = (at: Date): string => {
  if (Number.isNaN(at.getTime())) return "";
  const day = `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;
  const time = `${two(at.getHours())}:${two(at.getMinutes())}`;
  return time === "00:00" ? day : `${day} ${time}`;
};
/**
 * A CSV file that spreadsheets open without asking, as they expect it where `language` is spoken: with a decimal comma
 * the cells are parted by semicolons. Cells that a spreadsheet would run as a formula are defused.
 */
export function toCsv<Row>(
  rows: readonly Row[],
  columns: readonly Column<Row>[],
  language = "en",
): string {
  const point = (1.5).toLocaleString(language, { numberingSystem: "latn" })[1] ?? ".";
  const cell = (value: CellValue) => {
    if (typeof value === "number") return String(value).replace(".", point);
    const raw = value instanceof Date ? stamp(value) : String(value ?? "");
    const text = typeof value === "string" && /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return /[",\n\r;]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  const lines = [
    columns.map((one) => cell(one.label)),
    ...rows.map((row) => columns.map((one) => cell(one.get(row)))),
  ];
  const between = point === "," ? ";" : ",";
  return `\uFEFF${lines.map((line) => line.join(between)).join("\r\n")}\r\n`;
}
/** Gives the page's visitor a file. */
export function download(name: string, text: string, type = "text/csv"): void {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
