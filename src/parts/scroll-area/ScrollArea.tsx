import { ScrollArea as Base } from "@base-ui/react/scroll-area";
import type { ReactNode } from "react";
import { bit, type Pieces } from "../../core/Bit";

export interface ScrollAreaProps {
  children: ReactNode;
  /** Any CSS length; then it scrolls up and down. */
  height?: string;
  /** What is inside, for screen readers: a scrolling area can have the focus. */
  label?: string;
  className?: string;
  pieces?: Pieces<"root" | "bar">;
}
/**
 * An area of its own that scrolls, with a thin bar in the colours of the theme and shaded edges where more is hidden.
 *
 * @example
 * <ScrollArea height="16rem" label="Log"><LogLines /></ScrollArea>
 */
export function ScrollArea({ children, height, label, className, pieces }: ScrollAreaProps) {
  return (
    <Base.Root
      {...bit("scroll-area", pieces?.root, {
        ...(className ? { className } : {}),
        style: { height },
      })}
    >
      <Base.Viewport data-k="scroll-view" role={label ? "region" : undefined} aria-label={label}>
        <Base.Content>{children}</Base.Content>
      </Base.Viewport>
      {(["vertical", "horizontal"] as const).map((way) => (
        <Base.Scrollbar key={way} {...bit("scroll-bar", pieces?.bar)} orientation={way}>
          <Base.Thumb data-k="scroll-thumb" />
        </Base.Scrollbar>
      ))}
    </Base.Root>
  );
}
