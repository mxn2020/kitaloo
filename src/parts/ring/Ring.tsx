import type { ReactNode } from "react";
import { useKit } from "../../core/context";

export interface RingProps {
  /** 0 to `max`. */
  value: number;
  max?: number;
  /** What it counts; read aloud with the value. */
  label: string;
  /** Any CSS length. */
  size?: string;
  /** What stands in the middle. Default: the percent. */
  children?: ReactNode;
  className?: string;
}
/**
 * A part of a whole as a ring, where there is no room for a bar.
 *
 * @example
 * <Ring label="Lessons done" value={7} max={12}>7/12</Ring>
 */
export function Ring({ value, max = 100, label, size = "4rem", children, className }: RingProps) {
  const { language } = useKit();
  const part = Math.min(1, Math.max(0, max ? value / max : 0));
  const text = part.toLocaleString(language, { style: "percent" });
  return (
    <span
      data-k="ring"
      className={className}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label}: ${text}`}
    >
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="17" pathLength="100" />
        <circle
          cx="20"
          cy="20"
          r="17"
          pathLength="100"
          data-on=""
          strokeDasharray={`${part * 100} 100`}
        />
      </svg>
      <span aria-hidden="true">{children ?? text}</span>
    </span>
  );
}
