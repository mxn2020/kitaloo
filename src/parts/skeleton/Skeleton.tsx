import type { CSSProperties } from "react";

export interface SkeletonProps {
  /** text: lines · box: a picture or card · round: a face */
  kind?: "text" | "box" | "round";
  /** For text: how many lines. The last one is shorter, as last lines are. */
  lines?: number;
  width?: string;
  height?: string;
  className?: string;
  style?: CSSProperties;
}
/**
 * The shape of what is coming, so that nothing jumps when it arrives. Screen readers skip it; put `aria-busy` on the
 * area that waits.
 *
 * @example
 * <Skeleton lines={3} />
 */
export function Skeleton({
  kind = "text",
  lines = 1,
  width,
  height,
  className,
  style,
}: SkeletonProps) {
  return (
    <span
      data-k="skeleton"
      data-kind={kind}
      className={className}
      style={{ width, height, ...style }}
      aria-hidden="true"
    >
      {kind === "text" && Array.from({ length: lines }, (_, i) => <span key={i} />)}
    </span>
  );
}
