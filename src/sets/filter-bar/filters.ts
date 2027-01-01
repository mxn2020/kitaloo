import type { ReactNode } from "react";
import { fits } from "../../parts/combobox/Combobox";
import type { DayRange } from "../../parts/date-field/DateField";
import type { Option } from "../../parts/select/Select";

/** What one filter holds: a choice, several, a range of days, or on. */
export type FilterValue = string | readonly string[] | DayRange | boolean;
/** All filters that are set, by key; `search` holds the words. */
export type Filters = Readonly<Record<string, FilterValue | undefined>>;

/** One thing to filter by. `get` is only needed for `filterRows`. */
export type FilterKind<Row = never> = {
  key: string;
  label: string;
  icon?: ReactNode;
  get?: (row: Row) => string | boolean | null | undefined;
} & ({ kind: "one" | "many"; options: readonly Option[] } | { kind: "days" } | { kind: "switch" });
export interface SavedView {
  name: string;
  filters: Filters;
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
      if (!Array.isArray(wanted) || typeof has !== "string") return false;
      if (one.kind === "many") return wanted.includes(has);
      const [from, to] = wanted as readonly string[];
      const day = has.slice(0, 10);
      return from !== undefined && to !== undefined && day >= from && day <= to;
    });
  });
}
