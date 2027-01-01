import { type ReactNode, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useKit } from "../../core/context";
import { keep, recall } from "../../core/save";
import { Button } from "../../parts/button/Button";
import { DateRangeField, type DayRange } from "../../parts/date-field/DateField";
import { sayDay } from "../../parts/date-field/days";
import { IconButton } from "../../parts/icon-button/IconButton";
import { IconCheck, IconClose, IconFilter, IconPlus } from "../../parts/icon/icons";
import { Checkbox } from "../../parts/checkbox/Checkbox";
import { Popover } from "../../parts/popover/Popover";
import { SearchField } from "../../parts/search-field/SearchField";
import { Select } from "../../parts/select/Select";
import { Sheet } from "../../parts/sheet/Sheet";
import { Switch } from "../../parts/switch/Switch";
import { TextField } from "../../parts/text-field/TextField";
import { enSets } from "../../words/en/sets";
import { useWords } from "../../words/useWords";
import {
  type FilterKind,
  type Filters,
  isSameFilters,
  isSet,
  type SavedView,
  tidy,
} from "./filters";

export interface FilterBarProps<Row = never> {
  kinds: readonly FilterKind<Row>[];
  value: Filters;
  onChange: (filters: Filters) => void;
  /** How many things are left; it is read aloud after each change. */
  found?: number;
  /** Views that are always there: "Overdue", "Mine". */
  views?: readonly SavedView[];
  /** Keeps people's own views on this device under this name. */
  saveAs?: string;
  /** Or keep them yourself, for instance with the account. */
  ownViews?: readonly SavedView[];
  onOwnViews?: (views: readonly SavedView[]) => void;
  /** Buttons at the end of the row. */
  actions?: ReactNode;
  className?: string;
  pieces?: Pieces<"root" | "views" | "row" | "chips">;
}
const areViews = (value: unknown): value is readonly SavedView[] =>
  Array.isArray(value) && value.every((one) => typeof one?.name === "string" && one.filters);
const keyOf = (name: string) => `kitaloo.views.${name}`;

/**
 * Search, filters and saved views above a list. What is set stands below as words that can be taken away one by one; on
 * phones the filters move into a sheet.
 *
 * @example
 * <FilterBar kinds={kinds} value={filters} onChange={setFilters} found={shown.length} saveAs="invoices" />
 */
export function FilterBar<Row = never>(props: FilterBarProps<Row>) {
  const {
    kinds,
    value,
    onChange,
    found,
    views = [],
    saveAs,
    ownViews,
    onOwnViews,
    actions,
  } = props;
  const { className, pieces } = props;
  const say = useWords(enSets);
  const { language } = useKit();
  const [kept, setKept] = useState<readonly SavedView[]>(
    () => (saveAs && typeof window !== "undefined" && recall(keyOf(saveAs), areViews)) || [],
  );
  const [name, setName] = useState("");
  const [isNaming, setIsNaming] = useState(false);
  const own = ownViews ?? kept;
  const setOwn = (next: readonly SavedView[]) => {
    setKept(next);
    if (saveAs) keep(keyOf(saveAs), next);
    onOwnViews?.(next);
  };
  const set = (key: string, next: Filters[string]) => onChange(tidy({ ...value, [key]: next }));
  const all: readonly SavedView[] = [{ name: say("filter.all"), filters: {} }, ...views, ...own];
  const here = all.find((one) => isSameFilters(one.filters, value));
  const isOwn = here !== undefined && own.includes(here);
  const canSave = Boolean(saveAs || onOwnViews) && !here;
  const active = kinds.filter((one) => isSet(value[one.key]));
  const hasViews = all.length > 1 || canSave;
  const controls = kinds.map((one) => (
    <Control
      key={one.key}
      kind={one}
      value={value[one.key]}
      onChange={(next) => set(one.key, next)}
    />
  ));
  const wordsOf = (one: FilterKind<Row>): string => {
    const has = value[one.key];
    if (one.kind === "switch") return one.label;
    if (one.kind === "days") {
      const days = (has as DayRange).map((day) => sayDay(day, language, { dateStyle: "medium" }));
      return `${one.label}: ${days.join(" – ")}`;
    }
    const chosen = typeof has === "string" ? [has] : (has as readonly string[]);
    const labels = chosen.map((v) => one.options.find((option) => option.value === v)?.label ?? v);
    return `${one.label}: ${labels.join(", ")}`;
  };
  return (
    <Bit k="filter-bar" role="search" className={className} piece={pieces?.root}>
      {hasViews && (
        <Bit k="filter-views" role="group" aria-label={say("filter.views")} piece={pieces?.views}>
          {all.map((one) => (
            <button
              type="button"
              key={one.name}
              data-k="filter-view"
              aria-pressed={one === here}
              onClick={() => onChange(one.filters)}
            >
              {one.name}
            </button>
          ))}
          {isOwn && (
            <IconButton
              label={say("filter.delete", { name: here.name })}
              size="small"
              onClick={() => {
                setOwn(own.filter((one) => one !== here));
                onChange({});
              }}
            >
              <IconClose />
            </IconButton>
          )}
          {canSave && (
            <Popover
              isOpen={isNaming}
              onOpenChange={setIsNaming}
              title={say("filter.save")}
              trigger={
                <Button size="small" kind="quiet" icon={<IconPlus />}>
                  {say("filter.save")}
                </Button>
              }
            >
              <form
                data-k="filter-name"
                onSubmit={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  const words = name.trim();
                  if (!words) return;
                  setOwn([
                    ...own.filter((one) => one.name !== words),
                    { name: words, filters: value },
                  ]);
                  setName("");
                  setIsNaming(false);
                }}
              >
                <TextField
                  label={say("filter.name")}
                  value={name}
                  onChange={setName}
                  maxLength={40}
                />
                <Button type="submit" kind="main">
                  {say("save")}
                </Button>
              </form>
            </Popover>
          )}
        </Bit>
      )}
      <Bit k="filter-row" piece={pieces?.row}>
        <SearchField
          label={say("filter.search")}
          value={typeof value.search === "string" ? value.search : ""}
          onChange={(words) => set("search", words)}
        />
        <div data-k="filter-controls">{controls}</div>
        {kinds.length > 0 && (
          <Sheet
            side="bottom"
            title={say("filter.more")}
            trigger={
              <Button data-filter-open="" icon={<IconFilter />}>
                {say("filter.more")}
                {active.length > 0 && ` (${active.length})`}
              </Button>
            }
            actions={found !== undefined && <strong>{say("filter.found", { n: found })}</strong>}
          >
            <div data-k="filter-sheet">{controls}</div>
          </Sheet>
        )}
        {actions && <div data-k="filter-actions">{actions}</div>}
      </Bit>
      {(active.length > 0 || (found !== undefined && isSet(value.search))) && (
        <Bit k="filter-chips" piece={pieces?.chips}>
          {found !== undefined && <span role="status">{say("filter.found", { n: found })}</span>}
          {active.map((one) => (
            <button
              type="button"
              key={one.key}
              data-k="filter-chip"
              onClick={() => set(one.key, undefined)}
            >
              <span>{wordsOf(one)}</span>
              <IconClose size="1em" />
            </button>
          ))}
          <Button size="small" kind="quiet" onClick={() => onChange({})}>
            {say("filter.clear")}
          </Button>
        </Bit>
      )}
    </Bit>
  );
}

interface ControlProps {
  kind: FilterKind;
  value: Filters[string];
  onChange: (value: Filters[string]) => void;
}
function Control<Row>({
  kind,
  value,
  onChange,
}: Omit<ControlProps, "kind"> & { kind: FilterKind<Row> }) {
  const say = useWords(enSets);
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
  const chosen = Array.isArray(value) ? (value as readonly string[]) : [];
  return (
    <div data-k="filter-many">
      <Popover
        align="start"
        trigger={
          <Button icon={chosen.length ? <IconCheck /> : kind.icon}>
            {label}
            {chosen.length > 0 && ` (${chosen.length})`}
          </Button>
        }
      >
        {kind.options.map((one) => (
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
        ))}
      </Popover>
    </div>
  );
}
