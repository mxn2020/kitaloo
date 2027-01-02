import type { ComponentPropsWithRef, CSSProperties, ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";

export interface BesideProps extends Omit<ComponentPropsWithRef<"div">, "ref"> {
  /** What is narrow: a summary, filters, help. */
  side: ReactNode;
  /** How wide it is where there is room. Default "20rem". */
  sideWidth?: string;
  /** At which edge it stands. Default "end". */
  place?: "start" | "end";
  /** The side stays in sight while the rest scrolls. */
  isInSight?: boolean;
  /** Where there is no room for two columns: under the rest, above it, or not at all. Default "below". */
  narrow?: "below" | "above" | "hidden";
  children: ReactNode;
  pieces?: Pieces<"root" | "main" | "side">;
}
/**
 * A wide column and a narrow one: a form with its summary, a list with its filters. On a phone they stand one below the
 * other. For columns of the same width use `Grid`.
 *
 * @example
 * <Beside isInSight side={<Card title="Your order"><Facts items={facts} /></Card>}><OrderForm /></Beside>
 */
export function Beside(props: BesideProps) {
  const { side, sideWidth, place = "end", isInSight, narrow = "below", children, ...rest } = props;
  const { pieces, style, ...more } = rest;
  const aside = (
    <Bit key="side" k="beside-side" piece={pieces?.side}>
      {side}
    </Bit>
  );
  const main = (
    <Bit key="main" k="beside-main" piece={pieces?.main}>
      {children}
    </Bit>
  );
  // The order in the page is the order of reading and of the keys on a phone; only drawing changes with the room.
  return (
    <Bit
      {...more}
      k="beside"
      data-place={place}
      data-narrow={narrow}
      data-in-sight={isInSight || undefined}
      style={sideWidth ? ({ "--k-beside-side": sideWidth, ...style } as CSSProperties) : style}
      piece={pieces?.root}
    >
      <div data-k="beside-in">{narrow === "above" ? [aside, main] : [main, aside]}</div>
    </Bit>
  );
}
