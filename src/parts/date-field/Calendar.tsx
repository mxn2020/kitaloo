import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { bit, Bit, type Pieces } from "../../core/Bit";
import { useKit } from "../../core/context";
import { enDate } from "../../words/en/date";
import { useWords } from "../../words/useWords";
import { Button } from "../button/Button";
import { IconButton } from "../icon-button/IconButton";
import { IconChevronLeft, IconChevronRight } from "../icon/icons";
import { addDays, addMonths, type Day, firstWeekday, sayDay, today, weeksOf } from "./days";

export interface CalendarProps {
  /** The chosen day, or the first one of a range. */
  from?: Day | null;
  /** The last one of a range. */
  to?: Day | null;
  onPick: (day: Day) => void;
  min?: Day;
  max?: Day;
  /** Days that cannot be chosen: weekends, holidays, sold out. */
  isClosed?: (day: Day) => boolean | string;
  /** Puts the keys on the chosen day when it opens. */
  autoFocus?: boolean;
  pieces?: Pieces<"root" | "day">;
}
const MOVES: Readonly<Record<string, (day: Day, turn: 1 | -1) => Day>> = {
  ArrowLeft: (day, turn) => addDays(day, -turn),
  ArrowRight: (day, turn) => addDays(day, turn),
  ArrowUp: (day) => addDays(day, -7),
  ArrowDown: (day) => addDays(day, 7),
  PageUp: (day) => addMonths(day, -1),
  PageDown: (day) => addMonths(day, 1),
};
/** A month to choose from. Arrows move by days and weeks, Page Up and Page Down by months. */
export function Calendar({
  from,
  to,
  onPick,
  min,
  max,
  isClosed,
  autoFocus,
  pieces,
}: CalendarProps) {
  const say = useWords(enDate);
  const { language } = useKit();
  const [at, setAt] = useState<Day>(from ?? (min && min > today() ? min : today()));
  const grid = useRef<HTMLTableElement>(null);
  const wantsFocus = useRef(Boolean(autoFocus));
  useEffect(() => {
    if (!wantsFocus.current) return;
    wantsFocus.current = false;
    grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [at]);
  const isShut = (day: Day) => Boolean((min && day < min) || (max && day > max) || isClosed?.(day));
  const press = (event: KeyboardEvent<HTMLTableElement>) => {
    const move = MOVES[event.key];
    if (!move) return;
    event.preventDefault();
    wantsFocus.current = true;
    setAt(move(at, getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1));
  };
  const weeks = weeksOf(at, firstWeekday(language));
  const month = at.slice(0, 7);
  return (
    <Bit k="calendar" piece={pieces?.root}>
      <div data-k="calendar-head">
        <IconButton
          label={say("date.previous")}
          look="solid"
          onClick={() => setAt(addMonths(at, -1))}
        >
          <IconChevronLeft />
        </IconButton>
        <strong aria-live="polite">
          {sayDay(at, language, { month: "long", year: "numeric" })}
        </strong>
        <IconButton label={say("date.next")} look="solid" onClick={() => setAt(addMonths(at, 1))}>
          <IconChevronRight />
        </IconButton>
      </div>
      <table data-k="calendar-grid" ref={grid} onKeyDown={press}>
        <thead>
          <tr>
            {weeks[0]?.map((day) => (
              <th key={day} scope="col" abbr={sayDay(day, language, { weekday: "long" })}>
                {sayDay(day, language, { weekday: "short" }).replace(".", "")}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((day) => {
                const isEnd = day === from || day === to;
                return (
                  <td key={day} data-between={(from && to && day > from && day < to) || undefined}>
                    <button
                      type="button"
                      {...bit(
                        "calendar-day",
                        typeof pieces?.day === "string" ? pieces.day : undefined,
                      )}
                      tabIndex={day === at ? 0 : -1}
                      aria-label={sayDay(day, language, { dateStyle: "full" })}
                      aria-pressed={isEnd}
                      aria-current={day === today() ? "date" : undefined}
                      data-outside={!day.startsWith(month) || undefined}
                      aria-disabled={isShut(day) || undefined}
                      onClick={() => {
                        setAt(day);
                        if (isShut(day)) return;
                        onPick(day);
                      }}
                    >
                      {Number(day.slice(8)).toLocaleString(language)}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {!isShut(today()) && !at.startsWith(today().slice(0, 7)) && (
        <Button size="small" kind="quiet" look="solid" onClick={() => setAt(today())}>
          {say("date.today")}
        </Button>
      )}
    </Bit>
  );
}
