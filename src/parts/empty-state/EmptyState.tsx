import type { ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { fit } from "../../core/fit";

export interface EmptyStateProps {
  /** bad: it could not be fetched. It is read aloud at once, and the action should try again. */
  kind?: "plain" | "bad";
  /** A drawing or an icon; only when it says something. */
  picture?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  /** The one thing to do now. */
  action?: ReactNode;
  level?: 2 | 3 | 4;
  className?: string;
  pieces?: Pieces<"root" | "title" | "text">;
}
/**
 * Where nothing is yet, nothing was found, or something could not be fetched: say why and offer the next step.
 *
 * @example
 * <EmptyState title="No invoices yet" action={<Button kind="main">Write the first one</Button>}>They appear here as soon as you save one.</EmptyState>
 */
export function EmptyState(props: EmptyStateProps) {
  const { kind = "plain", picture, title, children, action, level = 3, className, pieces } = props;
  return (
    <Bit
      k="empty-state"
      data-kind={kind}
      role={kind === "bad" ? "alert" : undefined}
      className={className}
      piece={pieces?.root}
    >
      {picture && <div data-k="empty-picture">{picture}</div>}
      <Bit as={`h${level}`} k="empty-title" style={fit(title)} piece={pieces?.title}>
        {title}
      </Bit>
      {children && (
        <Bit k="empty-text" piece={pieces?.text}>
          {children}
        </Bit>
      )}
      {action}
    </Bit>
  );
}
