import type { ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";
import { useKit } from "../../core/context";
import { useValue } from "../../core/useValue";
import { Badge } from "../../parts/badge/Badge";
import { Button } from "../../parts/button/Button";
import { IconCheck, IconMinus } from "../../parts/icon/icons";
import { Segments } from "../../parts/segments/Segments";
import { enSections } from "../../words/en/sections";
import { useWords } from "../../words/useWords";
import { sayMoney } from "./money";

export type Period = "month" | "year";
export interface Plan {
  id: string;
  name: string;
  /** Who it is for, in one line. */
  lead?: string;
  /** Cents with VAT, for a month and for a year. Both 0 or left out: free. */
  month?: number;
  year?: number;
  /** What is in it, the most important first. */
  points: readonly ReactNode[];
  isAdvised?: boolean;
  /** Words on the button in place of "Choose Plus". */
  label?: string;
}
/** One line of the comparison: a name and, by plan id, a word, a number, yes or no. */
export interface PlanRow {
  label: string;
  has: Readonly<Record<string, string | number | boolean>>;
}
export interface PlanCardsProps {
  plans: readonly Plan[];
  currency?: string;
  /** The id of the plan somebody has. */
  current?: string;
  onChoose: (plan: Plan, period: Period) => void;
  /** The id of the plan that is being bought just now. */
  busy?: string;
  period?: Period;
  onPeriod?: (period: Period) => void;
  /** A table under the cards. */
  compare?: readonly PlanRow[];
  level?: 2 | 3;
  className?: string;
  pieces?: Pieces<"root" | "plan" | "price" | "points">;
}
/**
 * Plans side by side with honest prices: VAT included, whole numbers, what a year costs and what it saves. No stroke
 * through invented old prices.
 *
 * @example
 * <PlanCards plans={plans} current="free" onChoose={buy} />
 */
export function PlanCards(props: PlanCardsProps) {
  const {
    plans,
    currency = "EUR",
    current,
    onChoose,
    busy,
    compare,
    level = 2,
    className,
    pieces,
  } = props;
  const say = useWords(enSections);
  const { language } = useKit();
  const [period, setPeriod] = useValue<Period>(props.period, "month", props.onPeriod);
  const money = (cents: number) => sayMoney(cents, currency, language);
  const hasBoth = plans.some((one) => one.month && one.year);
  return (
    <Bit k="plans" className={className} piece={pieces?.root}>
      <div data-k="plans-top">
        {hasBoth && (
          <Segments
            label={say("plan.period")}
            isLabelHidden
            options={[
              { value: "month", label: say("plan.month") },
              { value: "year", label: say("plan.year") },
            ]}
            value={period}
            onChange={setPeriod}
          />
        )}
        <span>{say("plan.vat")}</span>
      </div>
      <div data-k="plans-row">
        {plans.map((one) => {
          const price = one[period] ?? 0;
          const saved = period === "year" && one.month && one.year ? one.month * 12 - one.year : 0;
          const isCurrent = one.id === current;
          const Title = `h${level}` as const;
          return (
            <Bit
              as="section"
              key={one.id}
              k="plan"
              data-advised={one.isAdvised || undefined}
              data-current={isCurrent || undefined}
              piece={pieces?.plan}
            >
              <header data-k="plan-head">
                <Title data-k="plan-name" style={fit(one.name)}>
                  {one.name}
                </Title>
                {isCurrent ? (
                  <Badge kind="good">{say("plan.current")}</Badge>
                ) : (
                  one.isAdvised && <Badge kind="accent">{say("plan.advised")}</Badge>
                )}
              </header>
              {one.lead && <p data-k="plan-lead">{one.lead}</p>}
              <Bit as="p" k="plan-price" piece={pieces?.price}>
                <strong style={fit(price ? money(price) : say("plan.free"))}>
                  {price ? money(price) : say("plan.free")}
                </strong>
                {price > 0 && <span>{say(`plan.per.${period}`)}</span>}
                {saved > 0 && <small>{say("plan.saves", { sum: money(saved) })}</small>}
              </Bit>
              <Bit as="ul" k="plan-points" piece={pieces?.points}>
                {one.points.map((point, i) => (
                  <li key={i}>
                    <IconCheck />
                    <span>{point}</span>
                  </li>
                ))}
              </Bit>
              {!isCurrent && (
                <Button
                  kind={one.isAdvised ? "main" : "plain"}
                  isWide
                  isBusy={busy === one.id}
                  disabled={busy !== undefined && busy !== one.id}
                  onClick={() => onChoose(one, period)}
                >
                  {one.label ?? say("plan.choose", { name: one.name })}
                </Button>
              )}
            </Bit>
          );
        })}
      </div>
      {compare && (
        <details data-k="plans-compare">
          <summary>{say("plan.compare")}</summary>
          <div>
            <table>
              <thead>
                <tr>
                  <td />
                  {plans.map((one) => (
                    <th key={one.id} scope="col">
                      {one.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {compare.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {plans.map((one) => {
                      const has = row.has[one.id] ?? false;
                      return (
                        <td key={one.id}>
                          {has === true ? (
                            <IconCheck label={say("plan.has")} />
                          ) : has === false ? (
                            <IconMinus label={say("plan.not")} />
                          ) : typeof has === "number" ? (
                            has.toLocaleString(language)
                          ) : (
                            has
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </Bit>
  );
}
