import type { ReactNode } from "react";
import { fits } from "../../parts/combobox/Combobox";
import type { DayRange } from "../../parts/date-field/DateField";
import type { Option } from "../../parts/select/Select";

/** What one filter holds: a choice, several, a range of days, on, or an amount as "10..50" ("10.." from, "..50" to). */
export type FilterValue = string | readonly string[] | DayRange | boolean;
/** All filters that are set, by key; `search` holds the words. */
export type Filters = Readonly<Record<string, FilterValue | undefined>>;

/** One thing to filter by. `get` is only needed for `filterRows`. */
export type FilterKind<Row = never> = {
  key: string;
  label: string;
  icon?: ReactNode;
  get?: (row: Row) => string | number | boolean | null | undefined;
} & (
  | { kind: "one" | "many"; options: readonly Option[] }
  | { kind: "days" }
  | { kind: "switch" }
  /** From one number to another; either end may stay open. `format` writes it: `{ style: "currency", currency: "EUR" }`. */
  | { kind: "amount"; format?: Intl.NumberFormatOptions }
);
export interface SavedView {
  name: string;
  filters: Filters;
}
const AMOUNT = /^(-?\d+(?:\.\d+)?)?\.\.(-?\d+(?:\.\d+)?)?$/;
/** "10..50" as its two ends; an open one is undefined. */
export function endsOf(value: FilterValue | undefined): [from?: number, to?: number] {
  const [, from, to] = (typeof value === "string" && AMOUNT.exec(value)) || [];
  return [from ? Number(from) : undefined, to ? Number(to) : undefined];
}
export const isSet = (value: FilterValue | undefined): boolean =>
  Array.isArray(value) ? value.length > 0 : Boolean(value);
/** Empty ones are left out, so that equal filters are equal. */
export const tidy = (filters: Filters): Filters =>
  Object.fromEntries(
    Object.entries(filters)
      .filter(([, value]) => isSet(value))
      .sort(([one], [two]) => one.localeCompare(two)),
  );
export const isSameFilters = (one: Filters, two: Filters): boolean =>
  JSON.stringify(tidy(one)) === JSON.stringify(tidy(two));

/**
 * Filters rows in the page. With many thousand rows send the filters to your server instead; they are plain JSON.
 *
 * @example
 * const shown = filterRows(invoices, filters, kinds, (one) => `${one.customer} ${one.number}`);
 */
export function filterRows<Row>(
  rows: readonly Row[],
  filters: Filters,
  kinds: readonly FilterKind<Row>[],
  words: (row: Row) => string,
): Row[] {
  const search = typeof filters.search === "string" ? filters.search : "";
  return rows.filter((row) => {
    if (search && !fits({ label: words(row) }, search)) return false;
    return kinds.every((one) => {
      const wanted = filters[one.key];
      if (!isSet(wanted) || !one.get) return true;
      const has = one.get(row);
      if (one.kind === "switch") return Boolean(has);
      if (one.kind === "one") return has === wanted;
      if (one.kind === "amount") {
        const [from = -Infinity, to = Infinity] = endsOf(wanted);
        // "300 to 100" means the same as "100 to 300".
        return typeof has === "number" && has >= Math.min(from, to) && has <= Math.max(from, to);
      }
      if (!Array.isArray(wanted) || typeof has !== "string") return false;
      if (one.kind === "many") return wanted.includes(has);
      const [from, to] = wanted as readonly string[];
      const day = has.slice(0, 10);
      return from !== undefined && to !== undefined && day >= from && day <= to;
    });
  });
}

/**
 * Filters as the end of an address, so that a list can be sent to somebody and the back button works. What is not set
 * is not written.
 *
 * @example
 * navigate(`/invoices${writeFilters(filters)}`); // "/invoices?state=open&state=late&search=harbour"
 */
export function writeFilters(filters: Filters): string {
  const out = new URLSearchParams();
  for (const [key, value] of Object.entries(tidy(filters)))
    if (value === true) out.set(key, "1");
    else for (const one of [value].flat()) if (typeof one === "string") out.append(key, one);
  return out.size ? `?${out}` : "";
}
const DAY = /^\d{4}-\d{2}-\d{2}$/;
/**
 * Reads them back. Addresses are typed and cut off: what is no filter of `kinds`, or no choice of it, is left out.
 *
 * @example
 * const filters = readFilters(location.search, kinds);
 */
export function readFilters<Row>(search: string, kinds: readonly FilterKind<Row>[]): Filters {
  const given = new URLSearchParams(search.slice(0, 4000));
  const out: Record<string, FilterValue | undefined> = {
    search: given.get("search")?.slice(0, 200),
  };
  for (const one of kinds) {
    const all = [...new Set(given.getAll(one.key))];
    if (one.kind === "switch") out[one.key] = all[0] === "1";
    else if (one.kind === "days") {
      const [from = "", to = ""] = given.getAll(one.key);
      if (DAY.test(from) && DAY.test(to) && from <= to) out[one.key] = [from, to];
    } else if (one.kind === "amount")
      out[one.key] = endsOf(all[0]).some((end) => end !== undefined) ? all[0] : undefined;
    else {
      const known = all.filter((value) => one.options.some((option) => option.value === value));
      out[one.key] = one.kind === "many" ? known : known[0];
    }
  }
  return tidy(out);
}
