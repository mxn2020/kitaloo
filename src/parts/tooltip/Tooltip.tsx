import { Tooltip as Base } from "@base-ui/react/tooltip";
import type { ReactElement, ReactNode } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { usePortal } from "../../core/context";

export interface TooltipProps {
  /** A few words. Fingers never see a tooltip, so nothing necessary belongs here. */
  text: ReactNode;
  /** The thing it belongs to; one element that can have the focus. */
  children: ReactElement<Record<string, unknown>>;
  side?: "top" | "bottom" | "left" | "right";
  /** Milliseconds until it shows. */
  delay?: number;
  pieces?: Pieces<"popup">;
}
/**
 * A few words about a thing when the mouse rests on it or the keys reach it.
 *
 * @example
 * <Tooltip text="Saved 2 minutes ago"><Button>History</Button></Tooltip>
 */
export function Tooltip({ text, children, side = "top", delay = 500, pieces }: TooltipProps) {
  const portal = usePortal();
  return (
    <Base.Root>
      <Base.Trigger render={children} delay={delay} />
      <Base.Portal container={portal}>
        <Base.Positioner side={side} sideOffset={7} collisionPadding={8}>
          <Base.Popup {...bit("tooltip", pieces?.popup)}>{text}</Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
