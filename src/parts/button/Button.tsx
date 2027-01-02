import type { ComponentPropsWithRef, MouseEvent, ReactElement, ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useLook } from "../../core/context";
import type { PartLooks } from "../../theme/types";
import { Spinner } from "../spinner/Spinner";

export interface ButtonProps extends Omit<ComponentPropsWithRef<"button">, "type"> {
  /** main: the one thing to do here · plain: everything else · quiet: no box until touched · danger: it cannot be undone */
  kind?: "main" | "plain" | "quiet" | "danger";
  /** How it is drawn. Default: from the theme. */
  look?: PartLooks["button"];
  size?: "small" | "normal" | "big";
  /** An icon before the words. */
  icon?: ReactNode;
  /** An icon after the words, for instance an arrow. */
  after?: ReactNode;
  /** At work: a spinner, no second press, and the focus stays. */
  isBusy?: boolean;
  /** For a button that stays pressed: a star, a filter. It is read aloud as on or off. */
  isOn?: boolean;
  /** As wide as its place. */
  isWide?: boolean;
  /** With an address it is a real link that looks like a button. */
  href?: string;
  /** For a router's own link: `as={<Link to="/plans" />}`. */
  as?: ReactElement<Record<string, unknown>>;
  /** Default "button", so that no button sends a form by accident. */
  type?: "button" | "submit" | "reset";
  pieces?: Pieces<"root" | "icon" | "label">;
}
/**
 * Does something, or leads somewhere when it has an address. Say what happens: "Send invoice", not "OK".
 *
 * @example
 * <Button kind="main" icon={<IconSend />} onClick={send}>Send invoice</Button>
 */
export function Button({
  kind = "plain",
  look,
  size = "normal",
  icon,
  after,
  isBusy = false,
  isOn,
  isWide = false,
  href,
  as,
  type = "button",
  pieces,
  disabled,
  onClick,
  children,
  ...rest
}: ButtonProps) {
  const drawn = useLook("button", look, "solid");
  const shared = {
    k: "button",
    "data-kind": kind,
    "data-look": drawn,
    "data-size": size,
    "data-wide": isWide || undefined,
    "data-busy": isBusy || undefined,
    "data-on": isOn || undefined,
    children: (
      <>
        {(icon || isBusy) && (
          <Bit as="span" k="button-icon" piece={pieces?.icon}>
            {isBusy ? <Spinner label="" /> : icon}
          </Bit>
        )}
        {children != null && (
          <Bit as="span" k="button-label" piece={pieces?.label}>
            {children}
          </Bit>
        )}
        {after && (
          <Bit as="span" k="button-icon" piece={pieces?.icon}>
            {after}
          </Bit>
        )}
      </>
    ),
  };
  const click = (event: MouseEvent<HTMLButtonElement>) => {
    if (isBusy) event.preventDefault();
    else onClick?.(event);
  };
  const root = as ? { ...asObject(pieces?.root), render: as } : pieces?.root;
  // A link cannot be disabled: without an address it is plain text to a screen reader, which is what we want then.
  if (href !== undefined || as)
    return (
      <Bit
        {...(rest as ComponentPropsWithRef<"a">)}
        as="a"
        href={disabled ? undefined : href}
        aria-disabled={disabled || undefined}
        onClick={onClick as unknown as ComponentPropsWithRef<"a">["onClick"]}
        piece={root}
        {...shared}
      />
    );
  return (
    <Bit
      {...rest}
      as="button"
      type={type}
      disabled={disabled}
      aria-busy={isBusy || undefined}
      aria-pressed={isOn ?? rest["aria-pressed"]}
      onClick={click}
      piece={root}
      {...shared}
    />
  );
}
const asObject = (piece: Pieces<"root">["root"]) =>
  typeof piece === "string" ? { className: piece } : piece;
