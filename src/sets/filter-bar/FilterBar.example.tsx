import { useState } from "react";
import { FilterBar, type FilterKind, filterRows, type Filters } from "kitaloo/filter-bar";

interface Repair {
  who: string;
  state: string;
  bike: string;
}
const repairs: readonly Repair[] = [
  { who: "Karl Drais", state: "open", bike: "City" },
  { who: "Ada Lovelace", state: "done", bike: "Race" },
  { who: "Grace Hopper", state: "waits", bike: "Cargo" },
  { who: "Mary Jackson", state: "open", bike: "Cargo" },
];
const kinds: readonly FilterKind<Repair>[] = [
  {
    key: "state",
    kind: "many",
    label: "State",
    get: (one) => one.state,
    options: [
      { value: "open", label: "Open" },
      { value: "waits", label: "Waits for a part" },
      { value: "done", label: "Done" },
    ],
  },
];

export default function Example() {
  const [filters, setFilters] = useState<Filters>({ state: ["open"] });
  const shown = filterRows(repairs, filters, kinds, (one) => `${one.who} ${one.bike}`);
  return (
    <div style={{ width: "100%", display: "grid", gap: "1rem" }}>
      <FilterBar
        kinds={kinds}
        value={filters}
        onChange={setFilters}
        found={shown.length}
        views={[{ name: "Ready", filters: { state: ["done"] } }]}
        saveAs="example-repairs"
      />
      <ul style={{ margin: 0, paddingInlineStart: "1.2em" }}>
        {shown.map((one) => (
          <li key={one.who}>
            {one.who}, {one.bike.toLowerCase()} bike
          </li>
        ))}
      </ul>
    </div>
  );
}
