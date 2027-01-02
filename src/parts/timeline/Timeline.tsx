import { type ReactNode, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useKit } from "../../core/context";
import { sayDayOf, sayWhen, stampOf } from "../../core/say";
import { enWork } from "../../words/en/work";
import { useWords } from "../../words/useWords";
import { Button } from "../button/Button";

export interface TimelineItem {
  id: string;
  title: ReactNode;
  at?: Date;
  /** More about it, under the title. */
  text?: ReactNode;
  /** An icon or a small `Avatar` in place of the dot. */
  icon?: ReactNode;
  kind?: "plain" | "accent" | "good" | "warn" | "bad";
}
export interface TimelineProps {
  /** The newest first, or the oldest: as you want it read. */
  items: readonly TimelineItem[];
  /** A heading for each day: for what people did. Without, each row carries its own date. */
  isByDay?: boolean;
  /** Without `isByDay`: the time stands behind the day. */
  hasTime?: boolean;
  /** So many are shown at first; a button brings more. Default 30. */
  most?: number;
  /** What happened here, for screen readers. */
  label?: string;
  level?: 2 | 3 | 4;
  className?: string;
  pieces?: Pieces<"root" | "item" | "title" | "text">;
}
const dayOf = (at: Date | undefined) => (at && stampOf(at) ? at.toDateString() : "");
/**
 * What happened, one thing under the other: the life of an order, or what everybody did today.
 *
 * @example
 * <Timeline label="Order 48" items={[{ id: "sent", title: "Sent", at: sentAt, kind: "good" }]} />
 */
export function Timeline(props: TimelineProps) {
  const { items, isByDay, hasTime, most = 30, label, level = 3, className, pieces } = props;
  const say = useWords(enWork);
  const { language } = useKit();
  const [shown, setShown] = useState(most);
  const Title = `h${level}` as const;
  if (!items.length) return <p data-k="timeline-none">{say("time.none")}</p>;
  const list = items.slice(0, shown);
  const days: { day: string; at?: Date; items: TimelineItem[] }[] = [];
  for (const one of list) {
    const day = isByDay ? dayOf(one.at) : "";
    const last = days.at(-1);
    if (last && last.day === day) last.items.push(one);
    else days.push({ day, at: one.at, items: [one] });
  }
  return (
    <Bit
      k="timeline"
      className={className}
      piece={pieces?.root}
      role={label ? "group" : undefined}
      aria-label={label}
    >
      {days.map((day, i) => (
        <section key={`${day.day}${i}`} data-k="timeline-day">
          {day.day && day.at && <Title>{sayDayOf(day.at, language)}</Title>}
          <ol>
            {day.items.map((one) => (
              <Bit as="li" key={one.id} k="timeline-item" piece={pieces?.item}>
                <span
                  data-k="timeline-mark"
                  data-kind={one.kind}
                  data-icon={one.icon ? "" : undefined}
                >
                  {one.icon}
                </span>
                <div data-k="timeline-body">
                  <div data-k="timeline-row">
                    <Bit k="timeline-title" piece={pieces?.title}>
                      {one.title}
                    </Bit>
                    {stampOf(one.at) && (
                      <time dateTime={stampOf(one.at)}>
                        {sayWhen(
                          one.at,
                          language,
                          isByDay
                            ? { timeStyle: "short" }
                            : { dateStyle: "medium", timeStyle: hasTime ? "short" : undefined },
                        )}
                      </time>
                    )}
                  </div>
                  {one.text && (
                    <Bit k="timeline-text" piece={pieces?.text}>
                      {one.text}
                    </Bit>
                  )}
                </div>
              </Bit>
            ))}
          </ol>
        </section>
      ))}
      {items.length > shown && (
        <Button size="small" onClick={() => setShown(shown + most)}>
          {say("time.more")}
        </Button>
      )}
    </Bit>
  );
}
