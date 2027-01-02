import type { ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";

export interface Fact {
  /** What it is: "Delivery". */
  label: string;
  /** What is so: a word, a number, a link, a `Badge`. */
  value: ReactNode;
  /** A small line under the value. */
  hint?: ReactNode;
  /** The sum at the end: larger, with a rule above. */
  isTotal?: boolean;
}
export interface FactsProps {
  items: readonly Fact[];
  /** spread: the value at the far edge, for sums · columns: values below each other · tiles: each under its label */
  kind?: "spread" | "columns" | "tiles";
  className?: string;
  pieces?: Pieces<"root" | "fact" | "label" | "value">;
}
/**
 * What is known about one thing, as label and value: the summary of a booking, the details of a customer, the sum of an
 * order. Long values go under their label before they break.
 *
 * @example
 * <Facts items={[{ label: "Shipping", value: "€4.90" }, { label: "Total", value: "€68.90", isTotal: true }]} />
 */
export function Facts({ items, kind = "spread", className, pieces }: FactsProps) {
  return (
    <Bit as="dl" k="facts" data-kind={kind} className={className} piece={pieces?.root}>
      {items.map((one, i) => (
        <Bit
          key={`${one.label}${i}`}
          k="fact"
          data-total={one.isTotal || undefined}
          piece={pieces?.fact}
        >
          <Bit as="dt" k="fact-label" piece={pieces?.label}>
            {one.label}
          </Bit>
          <Bit as="dd" k="fact-value" piece={pieces?.value}>
            {one.value}
            {one.hint && <small data-k="fact-hint">{one.hint}</small>}
          </Bit>
        </Bit>
      ))}
    </Bit>
  );
}
