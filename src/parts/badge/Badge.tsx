import type { ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useLook } from "../../core/context";
import type { PartLooks } from "../../theme/types";

export interface BadgeProps {
  kind?: "plain" | "accent" | "good" | "warn" | "bad";
  look?: PartLooks["badge"];
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  pieces?: Pieces<"root">;
}
/**
 * A state or kind in one or two words: "Paid", "Draft". The words carry the meaning; the colour only helps.
 *
 * @example
 * <Badge kind="good">Paid</Badge>
 */
export function Badge({ kind = "plain", look, icon, children, className, pieces }: BadgeProps) {
  const drawn = useLook("badge", look, "tint");
  return (
    <Bit
      as="span"
      k="badge"
      data-kind={kind}
      data-look={drawn}
      className={className}
      piece={pieces?.root}
    >
      {icon}
      {children}
    </Bit>
  );
}
