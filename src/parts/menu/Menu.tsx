import { Menu as Base } from "@base-ui/react/menu";
import type { ReactElement } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { usePortal } from "../../core/context";
import { PLACE, POPUP } from "../popup/popup";
import { type MenuItem, MenuItems, type MenuPiece } from "./items";

export interface MenuProps {
  /** The button that opens it. */
  trigger: ReactElement<Record<string, unknown>>;
  items: readonly MenuItem[];
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  pieces?: Pieces<MenuPiece>;
}
/**
 * Actions behind a button, given as a list: with icons, keys, switches, addresses and menus inside menus. First letters
 * jump to a row.
 *
 * @example
 * <Menu trigger={<Button>More</Button>} items={[
 *   { label: "Rename", icon: <IconPencil />, onChoose: rename },
 *   "line",
 *   { label: "Delete", kind: "danger", onChoose: remove },
 * ]} />
 */
export function Menu({ trigger, items, side = "bottom", align = "start", pieces }: MenuProps) {
  const portal = usePortal();
  return (
    <Base.Root>
      <Base.Trigger render={trigger} />
      <Base.Portal container={portal}>
        <Base.Positioner {...PLACE} side={side} align={align}>
          <Base.Popup {...bit("menu", pieces?.popup)} {...POPUP}>
            <MenuItems items={items} pieces={pieces} />
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
