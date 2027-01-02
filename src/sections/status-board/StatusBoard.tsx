import type { CSSProperties, ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";
import { useKit } from "../../core/context";
import { sayWhen } from "../../core/say";
import { Badge } from "../../parts/badge/Badge";
import { Banner } from "../../parts/banner/Banner";
import { Timeline, type TimelineItem } from "../../parts/timeline/Timeline";
import { enSite } from "../../words/en/site";
import { useWords } from "../../words/useWords";

export type ServiceState = "up" | "slow" | "down" | "care";
export interface Service {
  id: string;
  name: string;
  state: ServiceState;
  /** One number for each day, the oldest first: the part of the day it could be reached, 0 to 1. null: not measured. */
  days?: readonly (number | null)[];
}
export interface StatusBoardProps {
  services: readonly Service[];
  /** When somebody or something last looked. */
  checkedAt?: Date;
  /** In place of the sentence made from the states. */
  title?: ReactNode;
  /** More about what is going on right now. */
  children?: ReactNode;
  /** What happened lately, the newest first; an empty list says that nothing did. */
  past?: readonly TimelineItem[];
  level?: 2 | 3;
  className?: string;
  pieces?: Pieces<"root" | "service">;
}
const WORST: readonly ServiceState[] = ["down", "slow", "care", "up"];
const KIND = { up: "good", slow: "warn", down: "bad", care: "accent" } as const;
const BANNER = { up: "good", slow: "warn", down: "bad", care: "info" } as const;
const colour = (part: number | null) =>
  part === null ? "none" : part >= 0.999 ? "up" : part >= 0.95 ? "slow" : "down";

/**
 * Does it work? One sentence for everything, then each service with its last weeks. It only draws what it is given:
 * days nobody measured stay empty and are not counted as good.
 *
 * @example
 * <StatusBoard services={[{ id: "app", name: "App", state: "up", days }]} checkedAt={lastLook} past={[]} />
 */
export function StatusBoard(props: StatusBoardProps) {
  const { services, checkedAt, title, children, past, level = 2, className, pieces } = props;
  const say = useWords(enSite);
  const { language } = useKit();
  const worst = WORST.find((one) => services.some((service) => service.state === one)) ?? "up";
  const Title = `h${level}` as const;
  const checked = sayWhen(checkedAt, language, { dateStyle: "medium", timeStyle: "short" });
  return (
    <Bit k="status-board" className={className} piece={pieces?.root}>
      <Banner kind={BANNER[worst]} title={title ?? say(`state.all.${worst}`)}>
        {children}
        {checked && <p data-k="status-checked">{say("state.checked", { when: checked })}</p>}
      </Banner>
      <ul data-k="status-list">
        {services.map((one) => {
          const known = (one.days ?? []).filter((day) => day !== null);
          const part = known.reduce((sum, day) => sum + day, 0) / known.length;
          // Rounded down: 99.99 percent is not "always".
          const percent = (Math.floor(part * 10_000) / 10_000).toLocaleString(language, {
            style: "percent",
            maximumFractionDigits: 2,
          });
          return (
            <Bit as="li" key={one.id} k="status-service" piece={pieces?.service}>
              <div data-k="status-row">
                <strong>{one.name}</strong>
                <Badge kind={KIND[one.state]}>{say(`state.${one.state}`)}</Badge>
              </div>
              {one.days && (
                <>
                  <div
                    data-k="status-days"
                    aria-hidden="true"
                    style={{ "--_days": one.days.length } as CSSProperties}
                  >
                    {one.days.map((day, i) => (
                      <i key={i} data-day={colour(day)} />
                    ))}
                  </div>
                  <small data-k="status-sum">
                    {known.length
                      ? say("state.days", { n: one.days.length, part: percent })
                      : say("state.days.none")}
                  </small>
                </>
              )}
            </Bit>
          );
        })}
      </ul>
      {past && (
        <section data-k="status-past">
          <Title style={fit(say("state.past"))}>{say("state.past")}</Title>
          {past.length ? (
            <Timeline items={past} level={level === 2 ? 3 : 4} />
          ) : (
            <p>{say("state.past.none")}</p>
          )}
        </section>
      )}
    </Bit>
  );
}
