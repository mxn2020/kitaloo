import type { ComponentPropsWithRef, ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";
import { useLook } from "../../core/context";
import type { PartLooks } from "../../theme/types";

export interface CardProps extends Omit<ComponentPropsWithRef<"section">, "title"> {
  title?: ReactNode;
  /** A line under the title. */
  lead?: ReactNode;
  /** A button or menu at the end of the title row. */
  corner?: ReactNode;
  foot?: ReactNode;
  look?: PartLooks["card"];
  /** Level of the title in the page. Default 2. */
  level?: 2 | 3 | 4;
  /** No room around the content: for tables, lists and pictures. */
  isTight?: boolean;
  pieces?: Pieces<"root" | "title" | "body" | "foot">;
}
/**
 * Things that belong together, as a sheet of its own. Depending on the theme it is a framed box, a quiet area or only a
 * rule with a title.
 *
 * @example
 * <Card title="Invoices" corner={<Button size="small">New</Button>}>…</Card>
 */
export function Card({
  title,
  lead,
  corner,
  foot,
  look,
  level = 2,
  isTight,
  pieces,
  children,
  ...rest
}: CardProps) {
  const drawn = useLook("card", look, "box");
  return (
    <Bit
      as="section"
      {...rest}
      k="card"
      data-look={drawn}
      data-tight={isTight || undefined}
      piece={pieces?.root}
    >
      {(title || corner) && (
        <header data-k="card-head">
          <div>
            <Bit as={`h${level}`} k="card-title" style={fit(title)} piece={pieces?.title}>
              {title}
            </Bit>
            {lead && <p data-k="card-lead">{lead}</p>}
          </div>
          {corner}
        </header>
      )}
      <Bit k="card-body" piece={pieces?.body}>
        {children}
      </Bit>
      {foot && (
        <Bit as="footer" k="card-foot" piece={pieces?.foot}>
          {foot}
        </Bit>
      )}
    </Bit>
  );
}
