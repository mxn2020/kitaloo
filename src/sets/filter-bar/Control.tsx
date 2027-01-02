import { useKit, useLook } from "../../core/context";
import { Checkbox } from "../../parts/checkbox/Checkbox";
import { DateRangeField, type DayRange } from "../../parts/date-field/DateField";
import { Field } from "../../parts/field/Field";
import { IconChevronDown } from "../../parts/icon/icons";
import { Popover } from "../../parts/popover/Popover";
import { Select } from "../../parts/select/Select";
import { Switch } from "../../parts/switch/Switch";
import { TextField } from "../../parts/text-field/TextField";
import { enDesk } from "../../words/en/desk";
import { type Say, useWords } from "../../words/useWords";
import { endsOf, type FilterKind, type Filters } from "./filters";

/** "from €10", "to €50", "€10 – €50". */
export function writeEnds(
  value: Filters[string],
  format: Intl.NumberFormatOptions | undefined,
  language: string,
  say: Say<keyof typeof enDesk>,
): string {
  // "50 €", not "50,00 €": the place is narrow.
  const short = { ...format, trailingZeroDisplay: "stripIfInteger" } as Intl.NumberFormatOptions;
  const [from, to] = endsOf(value).map((one) => one?.toLocaleString(language, short));
  if (from && to) return `${from} – ${to}`;
  return from ? `${say("filter.from")} ${from}` : to ? `${say("filter.to")} ${to}` : "";
}

interface ControlProps {
  kind: FilterKind;
  value: Filters[string];
  onChange: (value: Filters[string]) => void;
}
/** One filter as a field: in the row, and in the sheet of a phone. */
export function Control<Row>({
  kind,
  value,
  onChange,
}: Omit<ControlProps, "kind"> & { kind: FilterKind<Row> }) {
  const say = useWords(enDesk);
  const { language } = useKit();
  const look = useLook("field", undefined, "box");
  const { label } = kind;
  if (kind.kind === "switch")
    return <Switch label={label} value={Boolean(value)} onChange={onChange} />;
  if (kind.kind === "days")
    return (
      <DateRangeField
        label={label}
        value={(value as DayRange | undefined) ?? null}
        onChange={onChange}
      />
    );
  if (kind.kind === "one")
    return (
      <Select
        label={label}
        options={[{ value: "", label: say("filter.any") }, ...kind.options]}
        value={typeof value === "string" ? value : ""}
        onChange={(next) => onChange(next || undefined)}
      />
    );
  const isAmount = kind.kind === "amount";
  const chosen = Array.isArray(value) ? (value as readonly string[]) : [];
  // As it was typed: 1.0 is on its way to 1.05.
  const ends = typeof value === "string" ? value.split("..") : [];
  const words = isAmount
    ? writeEnds(value, kind.format, language, say)
    : kind.options
        .filter((one) => chosen.includes(one.value))
        .map((one) => one.label)
        .join(", ");
  const limit = (i: 0 | 1) => (
    <TextField
      label={say(i ? "filter.to" : "filter.from")}
      type="number"
      inputMode="decimal"
      step="any"
      value={ends[i] ?? ""}
      onChange={(text) => {
        const next = [0, 1].map((at) => (at === i ? text : (ends[at] ?? "")));
        onChange(next[0] || next[1] ? `${next[0]}..${next[1]}` : undefined);
      }}
    />
  );
  return (
    <div data-k="filter-many">
      <Field label={label} isGroup>
        <Popover
          align="start"
          trigger={
            <button
              type="button"
              data-k="field-box"
              data-look={look}
              aria-label={`${label}: ${words || say("filter.all")}`}
            >
              {kind.icon}
              <span data-k="filter-words" data-empty={!words || undefined}>
                {words || say("filter.all")}
              </span>
              <IconChevronDown />
            </button>
          }
        >
          {isAmount ? (
            <div data-k="filter-ends">
              {limit(0)}
              {limit(1)}
            </div>
          ) : (
            kind.options.map((one) => (
              <Checkbox
                key={one.value}
                label={one.label}
                hint={one.hint}
                value={chosen.includes(one.value)}
                onChange={(isOn) =>
                  onChange(
                    isOn ? [...chosen, one.value] : chosen.filter((other) => other !== one.value),
                  )
                }
              />
            ))
          )}
        </Popover>
      </Field>
    </div>
  );
}
