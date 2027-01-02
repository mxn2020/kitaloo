import type { ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useKit, useLook } from "../../core/context";
import type { PartLooks } from "../../theme/types";
import { Course } from "./Course";

export interface Figure {
  /** What is counted: "Takings today". */
  label: string;
  /** A number is written as the language writes it, see `format`; words stay as they are. */
  value: number | string;
  /** `{ style: "currency", currency: "EUR" }` … */
  format?: Intl.NumberFormatOptions;
  /** Against before: 0.12 is written as +12 %. */
  change?: number;
  /** Against what: "than last week". */
  than?: string;
  /** Fewer is the good news: open bills, complaints. */
  isLessBetter?: boolean;
  hint?: ReactNode;
  icon?: ReactNode;
  /** The last days or weeks as a small line; the newest stands at the end. */
  course?: readonly number[];
  /** Leads to what stands behind the number. */
  href?: string;
}
export interface FiguresProps {
  /** What the numbers are about; read aloud. */
  label: string;
  items: readonly Figure[];
  /** Default: as the cards of the theme. */
  look?: PartLooks["card"];
  className?: string;
  pieces?: Pieces<"root" | "figure" | "label" | "value" | "change">;
}
/**
 * The few numbers one looks at first, each with its change and its course. Two to six; for more use a `DataTable`.
 *
 * @example
 * <Figures label="Today" items={[
 *   { label: "Takings", value: 1284.5, format: { style: "currency", currency: "EUR" }, change: 0.12, than: "than last week" },
 *   { label: "Open orders", value: 15, change: -0.2, isLessBetter: true },
 * ]} />
 */
export function Figures({ label, items, look: given, className, pieces }: FiguresProps) {
  const { language } = useKit();
  const look = useLook("card", given, "box");
  const percent = new Intl.NumberFormat(language, {
    style: "percent",
    signDisplay: "exceptZero",
    maximumFractionDigits: 1,
  });
  return (
    <Bit
      as="ul"
      k="figures"
      aria-label={label}
      data-look={look}
      className={className}
      piece={pieces?.root}
    >
      {items.map((one) => {
        const { change, value } = one;
        const isGood = change ? change > 0 !== Boolean(one.isLessBetter) : undefined;
        return (
          <Bit as="li" key={one.label} k="figure" piece={pieces?.figure}>
            <Bit k="figure-label" piece={pieces?.label}>
              {one.icon}
              {one.href ? (
                <a data-k="figure-link" href={one.href}>
                  {one.label}
                </a>
              ) : (
                one.label
              )}
            </Bit>
            <Bit as="strong" k="figure-value" piece={pieces?.value}>
              {typeof value === "number" ? value.toLocaleString(language, one.format) : value}
            </Bit>
            {(change !== undefined || one.than || one.hint) && (
              <div data-k="figure-note">
                {change !== undefined && Number.isFinite(change) && (
                  <Bit
                    as="span"
                    k="figure-change"
                    data-kind={isGood === undefined ? undefined : isGood ? "good" : "bad"}
                    piece={pieces?.change}
                  >
                    {percent.format(change)}
                  </Bit>
                )}{" "}
                {one.than} {one.hint}
              </div>
            )}
            {one.course && one.course.length > 1 && <Course values={one.course} />}
          </Bit>
        );
      })}
    </Bit>
  );
}
