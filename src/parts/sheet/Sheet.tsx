import { Drawer as Base } from "@base-ui/react/drawer";
import type { ReactElement, ReactNode } from "react";
import { bit, Bit, type Pieces } from "../../core/Bit";
import { usePortal } from "../../core/context";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { IconButton } from "../icon-button/IconButton";
import { IconClose } from "../icon/icons";
import { VEIL } from "../veil/veil";

export interface SheetProps {
  trigger?: ReactElement<Record<string, unknown>>;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  title: ReactNode;
  /** start and end are the sides in reading direction; bottom is for phones. */
  side?: "start" | "end" | "bottom";
  children: ReactNode;
  actions?: ReactNode;
  /** The page behind stays usable: for a list of filters or an inspector. */
  isBeside?: boolean;
  pieces?: Pieces<"popup" | "veil" | "title" | "body" | "actions">;
}
/**
 * A sheet that comes in from an edge: details of a row, filters, a menu on phones. It can be swept away with a finger.
 *
 * @example
 * <Sheet trigger={<Button>Filters</Button>} title="Filters" side="end"><FilterForm /></Sheet>
 */
export function Sheet(props: SheetProps) {
  const {
    trigger,
    isOpen,
    onOpenChange,
    title,
    side = "end",
    children,
    actions,
    isBeside,
    pieces,
  } = props;
  const say = useWords(enParts);
  const portal = usePortal();
  const isRtl = portal ? getComputedStyle(portal).direction === "rtl" : false;
  const swipe = side === "bottom" ? "down" : (side === "end") !== isRtl ? "right" : "left";
  return (
    <Base.Root
      open={isOpen}
      onOpenChange={(open) => onOpenChange?.(open)}
      swipeDirection={swipe}
      modal={!isBeside}
      disablePointerDismissal={isBeside}
    >
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal container={portal}>
        {!isBeside && <Base.Backdrop {...bit(VEIL, pieces?.veil)} />}
        <Base.Viewport data-k="sheet-view" data-beside={isBeside || undefined}>
          <Base.Popup {...bit("sheet", pieces?.popup)} data-side={side} data-swipe={swipe}>
            {side === "bottom" && <span data-k="sheet-handle" aria-hidden="true" />}
            <header data-k="sheet-head">
              <Base.Title {...bit("sheet-title", pieces?.title)}>{title}</Base.Title>
              <Base.Close
                render={
                  <IconButton label={say("close")} look="solid">
                    <IconClose />
                  </IconButton>
                }
              />
            </header>
            <Base.Content {...bit("sheet-body", pieces?.body)}>{children}</Base.Content>
            {actions && (
              <Bit k="sheet-actions" piece={pieces?.actions}>
                {actions}
              </Bit>
            )}
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  );
}
