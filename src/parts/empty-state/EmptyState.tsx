import type { ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";

export interface EmptyStateProps {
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
 * Where nothing is yet, or nothing was found: say why and offer the next step.
 *
 * @example
 * <EmptyState title="No invoices yet" action={<Button kind="main">Write the first one</Button>}>They appear here as soon as you save one.</EmptyState>
 */
export function EmptyState(props: EmptyStateProps) {
  const { picture, title, children, action, level = 3, className, pieces } = props;
  return (
    <Bit k="empty-state" className={className} piece={pieces?.root}>
      {picture && <div data-k="empty-picture">{picture}</div>}
      <Bit as={`h${level}`} k="empty-title" piece={pieces?.title}>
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
