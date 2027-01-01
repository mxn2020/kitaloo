import {
  type ComponentPropsWithRef,
  type CSSProperties,
  cloneElement,
  createElement,
  type JSX,
  type ReactElement,
} from "react";

type Props = Record<string, unknown>;
/**
 * What an app may do with one inner piece of a part: give it a class (a string is enough), a style, or its own element.
 * The element gets everything the piece needs to work: names for screen readers, handlers and children.
 */
export type Piece =
  | string
  | {
      className?: string;
      style?: CSSProperties;
      render?: ReactElement<Props> | ((props: Props) => ReactElement);
    };
/** `pieces={{ label: "my-label", hint: { render: <MyHint /> } }}` */
export type Pieces<Name extends string> = Partial<Record<Name, Piece>>;

/** Classes in one string; empty ones are left out. */
export const join = (
  ...names: readonly (string | false | null | undefined)[]
): string | undefined => names.filter(Boolean).join(" ") || undefined;

const open = (piece: Piece | undefined) =>
  typeof piece === "string" ? { className: piece } : piece;

/** The props of a piece that Base UI draws; its own `render` takes the swapped element. */
export function bit(
  name: string,
  piece?: Piece,
  more?: { className?: string; style?: CSSProperties },
) {
  const own = open(piece);
  return {
    "data-k": name,
    className: join(more?.className, own?.className),
    style: { ...more?.style, ...own?.style },
    // Base UI takes a function too, but names its props more narrowly than we can.
    ...(own?.render ? { render: own.render as ReactElement } : {}),
  };
}

type Tag = keyof JSX.IntrinsicElements;
type BitProps<T extends Tag> = { k: string; as?: T; piece?: Piece | undefined } & Omit<
  ComponentPropsWithRef<T>,
  "as"
>;
/** One inner piece that we draw ourselves. */
export function Bit<T extends Tag = "div">({ k, as, piece, ...rest }: BitProps<T>): ReactElement {
  const given = rest as Props & { className?: string; style?: CSSProperties };
  const own = open(piece);
  const props: Props = {
    ...given,
    "data-k": k,
    className: join(given.className, own?.className),
    style: own?.style ? { ...given.style, ...own.style } : given.style,
  };
  const swapped = own?.render;
  if (!swapped) return createElement(as ?? "div", props);
  if (typeof swapped === "function") return swapped(props);
  return cloneElement(swapped, {
    ...props,
    ...swapped.props,
    className: join(props.className as string, swapped.props.className as string),
  });
}
