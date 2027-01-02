import type { ComponentPropsWithRef, CSSProperties, JSX, ReactNode } from "react";
import { Bit } from "../../core/Bit";

/** Room between things, from the theme: an airy look is airy here too. */
export type Gap = "none" | "xs" | "s" | "m" | "l" | "xl";
type Tag = "div" | "section" | "article" | "ul" | "ol" | "li" | "nav" | "form" | "main" | "aside";
interface Shared extends Omit<ComponentPropsWithRef<"div">, "ref"> {
  /** Default: "m" in a stack and in a grid, "s" in a row. */
  gap?: Gap;
  /** Which element it is in the page. Default "div". */
  as?: Tag;
  children?: ReactNode;
}
const draw = (
  k: string,
  { as = "div", gap, style, ...rest }: Shared,
  more: Readonly<Record<string, string | boolean | undefined>> = {},
  own?: CSSProperties,
): JSX.Element => (
  <Bit
    {...(rest as ComponentPropsWithRef<"div">)}
    as={as as "div"}
    k={k}
    data-gap={gap}
    style={own ? { ...own, ...style } : style}
    {...more}
  />
);
export interface StackProps extends Shared {
  /** Things keep their own width and stand at this edge. Default: as wide as the stack. */
  align?: "start" | "center" | "end";
}
/**
 * Things below each other with even room between them. With `Row`, `Grid` and `Page` a whole page stands without a line
 * of CSS of your own, and a new theme moves all of it.
 *
 * @example
 * <Stack gap="l"><PageHead title="Invoices" /><ItemList label="Invoices">…</ItemList></Stack>
 */
export const Stack = ({ align, ...rest }: StackProps) =>
  draw("stack", rest, { "data-align": align });

export interface RowProps extends Shared {
  /** Where things go when room is left. between: the first at the beginning, the last at the end. */
  spread?: "start" | "center" | "end" | "between";
  /** How they stand beside each other. Default "center". */
  align?: "start" | "center" | "end" | "baseline";
}
/**
 * Things beside each other. They go into the next line when there is no more room, so nothing leaves a phone.
 *
 * @example
 * <Row spread="between"><strong>12 invoices</strong><Button>Export</Button></Row>
 */
export const Row = ({ spread, align, ...rest }: RowProps) =>
  draw("row", rest, { "data-spread": spread, "data-align": align });

export interface GridProps extends Shared {
  /** A column is at least this wide; as many as fit stand beside each other. Default "16rem". */
  least?: string;
  /** Never more beside each other than this, so that three cards fill a wide page. */
  columns?: number;
}
/**
 * Equal columns, as many as there is room for, without a word about screens.
 *
 * @example
 * <Grid least="12rem">{tools.map((one) => <Card key={one.id} title={one.name} />)}</Grid>
 */
export const Grid = ({ least = "", columns, ...rest }: GridProps) => {
  // A little less than its share, for the room between them: that is never more than the largest gap.
  const size = columns ? `max(${least || "16rem"}, 100% / ${columns} - var(--k-gap-xl))` : least;
  return draw("grid", rest, {}, size ? ({ "--k-grid-least": size } as CSSProperties) : undefined);
};

export interface PageProps extends Shared {
  /** text: for reading and for forms · normal · full: all there is */
  width?: "text" | "normal" | "full";
  /** Room to the edge of the screen; inside an `AppFrame` it is there already. */
  isPadded?: boolean;
}
/**
 * What one page holds, as wide as it reads well and with the room of the theme between its parts.
 *
 * @example
 * <Page width="text"><PageHead title="Settings" /><DisplaySettings value={display} onChange={setDisplay} /></Page>
 */
export const Page = ({ width = "normal", isPadded, ...rest }: PageProps) =>
  draw("page", rest, { "data-width": width, "data-padded": isPadded || undefined });
