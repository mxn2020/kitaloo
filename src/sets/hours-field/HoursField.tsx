import type { ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useKit } from "../../core/context";
import { useValue } from "../../core/useValue";
import { Button } from "../../parts/button/Button";
import { addDays, firstWeekday, sayDay } from "../../parts/date-field/days";
import { Field } from "../../parts/field/Field";
import { IconButton } from "../../parts/icon-button/IconButton";
import { IconClose, IconCopy, IconPlus } from "../../parts/icon/icons";
import { Switch } from "../../parts/switch/Switch";
import { TimeField } from "../../parts/time-field/TimeField";
import { enRows } from "../../words/en/rows";
import { useWords } from "../../words/useWords";
import { type Hours, isDayWrong, type TimeSpan, WEEK, type Weekday, withBreak } from "./hours";

export interface HoursFieldProps {
  label: string;
  isLabelHidden?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  value?: Hours;
  start?: Hours;
  onChange?: (hours: Hours) => void;
  /** Minutes between two times the arrows offer. Default 15. */
  step?: number;
  /** For `{...form.bind("hours")}`. */
  name?: string;
  className?: string;
  pieces?: Pieces<"root" | "day">;
}
const NEVER: Hours = {};
const USUAL: readonly TimeSpan[] = [["09:00", "18:00"]];
/** 1 January 2024 was a Monday. */
const dayAt = (day: Weekday) => addDays("2024-01-01", day - 1);

/**
 * The opening hours of a week: each day open or closed, with a break if there is one. The week begins as the country
 * does it, and one day can be taken over for all others.
 *
 * @example
 * <HoursField label="Opening hours" value={hours} onChange={setHours} />
 */
export function HoursField(props: HoursFieldProps) {
  const { label, isLabelHidden, hint, error, step = 15, className, pieces } = props;
  const say = useWords(enRows);
  const { language } = useKit();
  const [hours, setHours] = useValue(props.value, props.start ?? NEVER, props.onChange);
  const from = firstWeekday(language) - 1;
  const week = [...WEEK.slice(from), ...WEEK.slice(0, from)];
  const nameOf = (day: Weekday) => sayDay(dayAt(day), language, { weekday: "long" });
  const isOpen = (day: Weekday) => Boolean(hours[day]?.length);
  const open = week.filter(isOpen);
  const first = open[0];
  const set = (day: Weekday, spans: readonly TimeSpan[]) => setHours({ ...hours, [day]: spans });
  const canCopy =
    first && open.some((day) => JSON.stringify(hours[day]) !== JSON.stringify(hours[first]));
  return (
    <Bit k="hours" role="group" aria-label={label} className={className} piece={pieces?.root}>
      {!isLabelHidden && <strong data-k="hours-label">{label}</strong>}
      {hint && <p data-k="hours-hint">{hint}</p>}
      {week.map((day) => {
        const spans = hours[day] ?? [];
        const [one] = spans;
        const words = { day: nameOf(day) };
        const time = (i: number, end: 0 | 1, [a, b]: TimeSpan) => (
          <TimeField
            label={say(end ? "hours.to" : "hours.from", words)}
            isLabelHidden
            step={step}
            value={end ? b : a}
            onChange={(next) => set(day, spans.with(i, end ? [a, next] : [next, b]))}
          />
        );
        return (
          <Bit key={day} k="hours-day" role="group" aria-label={words.day} piece={pieces?.day}>
            <Switch
              label={words.day}
              value={isOpen(day)}
              onChange={(isOn) => set(day, isOn ? ((first && hours[first]) ?? USUAL) : [])}
            />
            <Field error={isDayWrong(spans) ? say("hours.wrong") : undefined}>
              <div data-k="hours-spans">
                {!one && <span data-k="hours-closed">{say("hours.closed")}</span>}
                {spans.map((span, i) => (
                  <div key={i} data-k="hours-span">
                    {time(i, 0, span)}
                    <span aria-hidden="true">–</span>
                    {time(i, 1, span)}
                  </div>
                ))}
                {one && spans.length === 1 && (
                  <Button
                    size="small"
                    kind="quiet"
                    icon={<IconPlus />}
                    aria-label={say("hours.add", words)}
                    onClick={() => set(day, withBreak(one))}
                  >
                    {say("hours.break")}
                  </Button>
                )}
                {one && spans.length > 1 && (
                  <IconButton
                    size="small"
                    label={say("hours.join", words)}
                    onClick={() => set(day, [[one[0], spans.at(-1)?.[1] ?? one[1]]])}
                  >
                    <IconClose />
                  </IconButton>
                )}
              </div>
            </Field>
          </Bit>
        );
      })}
      {error && (
        <p data-k="hours-fault" role="alert">
          {error}
        </p>
      )}
      {canCopy && (
        <Button
          size="small"
          kind="quiet"
          icon={<IconCopy />}
          onClick={() =>
            setHours({
              ...hours,
              ...Object.fromEntries(open.map((day) => [day, hours[first] ?? USUAL])),
            })
          }
        >
          {say("hours.copy", { day: nameOf(first) })}
        </Button>
      )}
    </Bit>
  );
}
