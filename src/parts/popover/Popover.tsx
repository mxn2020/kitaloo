import { Popover as Base } from "@base-ui/react/popover";
import { type ReactElement, type ReactNode, useRef } from "react";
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
/** What keys can reach. */
const REACHED =
  ':is(a[href], button, input, select, textarea, [tabindex]):not(:disabled, [tabindex="-1"])';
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
  const box = useRef<HTMLDivElement>(null);
  /** The sheet is not at its place yet: focus must not make the page jump to where it still is. */
  const begin = (way: string) => {
    const first = way === "touch" ? null : box.current?.querySelector<HTMLElement>(REACHED);
    (first ?? box.current)?.focus({ preventScroll: true });
    return false;
  };
  return (
    <Base.Root open={isOpen} onOpenChange={(open) => onOpenChange?.(open)}>
      <Base.Trigger render={trigger} />
      <Base.Portal container={portal}>
        <Base.Positioner {...PLACE} side={side} align={align}>
          <Base.Popup ref={box} initialFocus={begin} {...bit("popover", pieces?.popup)} {...POPUP}>
            {title && <Base.Title {...bit("popover-title", pieces?.title)}>{title}</Base.Title>}
            {children}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
