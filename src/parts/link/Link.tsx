import type { ComponentPropsWithRef, ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";

export interface LinkProps extends ComponentPropsWithRef<"a"> {
  /** quiet: underlined only when touched, for lists of addresses. */
  kind?: "normal" | "quiet";
  icon?: ReactNode;
  pieces?: Pieces<"root">;
}
/**
 * An address inside text or a list. Something that does work is a `Button`.
 *
 * @example
 * <Link href="/terms">Terms</Link>
 */
export function Link({ kind = "normal", icon, pieces, children, target, ...rest }: LinkProps) {
  return (
    <Bit
      as="a"
      rel={target === "_blank" ? "noopener" : undefined}
      {...rest}
      target={target}
      k="link"
      data-kind={kind}
      piece={pieces?.root}
    >
      {icon}
      {children}
    </Bit>
  );
}
