import { Input } from "@base-ui/react/input";
import { Popover } from "@base-ui/react/popover";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { useKit, useLook, usePortal } from "../../core/context";
import { useValue } from "../../core/useValue";
import { enDate } from "../../words/en/date";
import { useWords } from "../../words/useWords";
import { Field, type FieldPiece, type FieldShared } from "../field/Field";
import { IconButton } from "../icon-button/IconButton";
import { IconCalendar } from "../icon/icons";
import { PLACE, POPUP } from "../popup/popup";
import { Calendar, type CalendarProps } from "./Calendar";
import { type Day, readDay, sayDay } from "./days";

interface Shared extends FieldShared, Pick<CalendarProps, "min" | "max"> {
  /** Days that cannot be chosen. Answer with a sentence to say why: `(day) => isMonday(day) && "Closed on Mondays"`. */
  isClosed?: (day: Day) => boolean | string;
  className?: string;
  pieces?: Pieces<FieldPiece | "popup">;
}
export interface DateFieldProps extends Shared {
  /** A day as "2027-03-09"; null for none. */
  value?: Day | null;
  start?: Day | null;
  onChange?: (day: Day | null) => void;
}
function Sheet({ children, piece }: { children: ReactNode; piece?: Pieces<"popup">["popup"] }) {
  const portal = usePortal();
  return (
    <Popover.Portal container={portal}>
      <Popover.Positioner {...PLACE} align="end">
        <Popover.Popup {...bit("date-popup", piece)} {...POPUP} initialFocus={false}>
          {children}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}
/**
 * A day, typed as people write it ("3/9/27" in English, "9.3." in German, or with the month as a word) or picked from a month page. The value is always "2027-03-09",
 * so no time zone moves it.
 *
 * @example
 * <DateField label="Starts on" value={day} onChange={setDay} min="2027-01-01" />
 */
export function DateField(props: DateFieldProps) {
  const { value, start = null, onChange, min, max, isClosed, pieces } = props;
  const say = useWords(enDate);
  const { language } = useKit();
  const look = useLook("field", props.look, "box");
  const box = useRef<HTMLDivElement>(null);
  const [day, setDay] = useValue(value, start, onChange);
  const write = (one: Day | null) => (one ? sayDay(one, language, { dateStyle: "medium" }) : "");
  const [text, setText] = useState(write(day));
  const [wrong, setWrong] = useState<string>();
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    setText(day ? sayDay(day, language, { dateStyle: "medium" }) : "");
    setWrong(undefined);
  }, [day, language]);
  const read = () => {
    if (text === write(day)) return;
    const found = readDay(text, language, max);
    const why = !found
      ? say("date.wrong")
      : min && found < min
        ? say("date.early", { day: write(min) })
        : max && found > max
          ? say("date.late", { day: write(max) })
          : isClosed?.(found);
    const fits = found && !why;
    setWrong(!why || !text.trim() ? undefined : why === true ? say("date.closed") : why);
    if (fits) {
      setDay(found);
      setText(write(found));
    } else if (!text.trim()) setDay(null);
  };
  return (
    <Field {...props} error={wrong ?? props.error}>
      <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
        <div
          ref={box}
          {...bit("field-box", typeof pieces?.box === "string" ? pieces.box : undefined)}
          data-look={look}
        >
          <Input
            {...bit("field-input", pieces?.input)}
            value={text}
            placeholder={sayDay(max && max < "2027-12-31" ? max : "2027-12-31", language, {
              dateStyle: "short",
            })}
            autoComplete="off"
            data-unread={wrong ? "" : undefined}
            onValueChange={setText}
            onBlur={read}
            onKeyDown={(event) => event.key === "Enter" && read()}
          />
          <span data-k="field-after">
            <Popover.Trigger
              render={
                <IconButton label={say("date.choose")} size="small" look="solid">
                  <IconCalendar />
                </IconButton>
              }
            />
          </span>
        </div>
        <Sheet piece={pieces?.popup}>
          <Calendar
            from={day}
            {...{ min, max, isClosed }}
            autoFocus
            onPick={(one) => {
              setDay(one);
              setIsOpen(false);
            }}
          />
        </Sheet>
      </Popover.Root>
    </Field>
  );
}

export type DayRange = readonly [from: Day, to: Day];
export interface DateRangeFieldProps extends Shared {
  value?: DayRange | null;
  start?: DayRange | null;
  onChange?: (range: DayRange) => void;
}
/**
 * From one day to another: two presses on the same month page, in any order.
 *
 * @example
 * <DateRangeField label="Holiday" value={range} onChange={setRange} />
 */
export function DateRangeField(props: DateRangeFieldProps) {
  const { value, start = null, onChange, min, max, isClosed, pieces } = props;
  const say = useWords(enDate);
  const { language } = useKit();
  const look = useLook("field", props.look, "box");
  const [range, setRange] = useValue(value, start, onChange as (range: DayRange | null) => void);
  const [first, setFirst] = useState<Day | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const write = (one: Day) => sayDay(one, language, { dateStyle: "medium" });
  return (
    <Field {...props} isGroup>
      <Popover.Root
        open={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);
          setFirst(null);
        }}
      >
        <Popover.Trigger {...bit("field-box", pieces?.box)} data-look={look}>
          <span data-k="date-range-text" data-empty={!range || undefined}>
            {range ? `${write(range[0])} – ${write(range[1])}` : say("date.range")}
          </span>
          <span data-k="field-after">
            <IconCalendar />
          </span>
        </Popover.Trigger>
        <Sheet piece={pieces?.popup}>
          <p data-popup-title="" role="status">
            {say(first ? "date.last" : "date.range")}
          </p>
          <Calendar
            from={first ?? range?.[0]}
            to={first ? null : range?.[1]}
            {...{ min, max, isClosed }}
            autoFocus
            onPick={(day) => {
              if (!first) return setFirst(day);
              setRange(day < first ? [day, first] : [first, day]);
              setFirst(null);
              setIsOpen(false);
            }}
          />
        </Sheet>
      </Popover.Root>
    </Field>
  );
}
