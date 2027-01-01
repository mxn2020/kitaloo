import type { ReactNode } from "react";

export interface DividerProps {
  /** Words in the middle of the line: "or". */
  children?: ReactNode;
  isUpright?: boolean;
  className?: string;
}
/**
 * A rule between two things. Often more room does the same with less ink.
 *
 * @example
 * <Divider>or</Divider>
 */
export function Divider({ children, isUpright, className }: DividerProps) {
  return (
    <div
      data-k="divider"
      data-upright={isUpright || undefined}
      className={className}
      role={children ? undefined : "separator"}
      aria-orientation={children ? undefined : isUpright ? "vertical" : "horizontal"}
    >
      {children}
    </div>
  );
}
