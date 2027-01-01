import { Popover as Base } from "@base-ui/react/popover";
import type { ReactElement, ReactNode } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { usePortal } from "../../core/context";
import { PLACE, POPUP } from "../popup/popup";

export interface PopoverProps {
  /** The button that opens it. */
  trigger: ReactElement<Record<string, unknown>>;
  title?: ReactNode;
  children: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  pieces?: Pieces<"popup" | "title">;
}
/**
 * A small sheet beside its button for a few controls or an explanation. What needs a decision belongs in a `Dialog`.
 *
 * @example
 * <Popover trigger={<Button>Share</Button>} title="Share this page"><ShareOptions /></Popover>
 */
export function Popover(props: PopoverProps) {
  const {
    trigger,
    title,
    children,
    side = "bottom",
    align = "center",
    isOpen,
    onOpenChange,
    pieces,
  } = props;
  const portal = usePortal();
  return (
    <Base.Root open={isOpen} onOpenChange={(open) => onOpenChange?.(open)}>
      <Base.Trigger render={trigger} />
      <Base.Portal container={portal}>
        <Base.Positioner {...PLACE} side={side} align={align}>
          <Base.Popup {...bit("popover", pieces?.popup)} {...POPUP}>
            {title && <Base.Title {...bit("popover-title", pieces?.title)}>{title}</Base.Title>}
            {children}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
