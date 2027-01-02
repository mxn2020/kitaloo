import type { ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";
import { useLook } from "../../core/context";
import type { PartLooks } from "../../theme/types";

export interface PageHeadProps {
  title: ReactNode;
  lead?: ReactNode;
  /** Above the title: a `Breadcrumb`. */
  above?: ReactNode;
  /** What one can do on this page; the main button last. */
  actions?: ReactNode;
  look?: PartLooks["head"];
  level?: 1 | 2;
  className?: string;
  pieces?: Pieces<"root" | "title" | "lead" | "actions">;
}
/**
 * The beginning of a page: where one is, and the one or two things to do here.
 *
 * @example
 * <PageHead title="Invoices" lead="3 are overdue" actions={<Button kind="main">New invoice</Button>} />
 */
export function PageHead(props: PageHeadProps) {
  const { title, lead, above, actions, level = 1, className, pieces } = props;
  const look = useLook("head", props.look, "plain");
  return (
    <Bit as="header" k="page-head" data-look={look} className={className} piece={pieces?.root}>
      {above}
      <div data-k="page-head-row">
        <div data-k="page-head-text">
          <Bit as={`h${level}`} k="page-title" style={fit(title)} piece={pieces?.title}>
            {title}
          </Bit>
          {lead && (
            <Bit as="p" k="page-lead" piece={pieces?.lead}>
              {lead}
            </Bit>
          )}
        </div>
        {actions && (
          <Bit k="page-actions" piece={pieces?.actions}>
            {actions}
          </Bit>
        )}
      </div>
    </Bit>
  );
}
