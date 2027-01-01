import { ContextMenu as Base } from "@base-ui/react/context-menu";
import type { ReactNode } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { usePortal } from "../../core/context";
import { type MenuItem, MenuItems, type MenuPiece } from "../menu/items";
import { POPUP } from "../popup/popup";

export interface ContextMenuProps {
  items: readonly MenuItem[];
  /** The area with the menu: right mouse button, or a long press with a finger. */
  children: ReactNode;
  className?: string;
  pieces?: Pieces<MenuPiece | "area">;
}
/**
 * The menu of a thing itself. Offer the same actions somewhere in sight too: many people never find this one.
 *
 * @example
 * <ContextMenu items={rowActions}><InvoiceRow /></ContextMenu>
 */
export function ContextMenu({ items, children, className, pieces }: ContextMenuProps) {
  const portal = usePortal();
  return (
    <Base.Root>
      <Base.Trigger {...bit("context-area", pieces?.area, className ? { className } : undefined)}>
        {children}
      </Base.Trigger>
      <Base.Portal container={portal}>
        <Base.Positioner collisionPadding={8}>
          <Base.Popup {...bit("menu", pieces?.popup)} {...POPUP}>
            <MenuItems items={items} pieces={pieces} />
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
