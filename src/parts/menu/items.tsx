import { Menu as Base } from "@base-ui/react/menu";
import type { ReactNode } from "react";
import { bit, type Pieces } from "../../core/Bit";
import { usePortal } from "../../core/context";
import { IconCheck, IconChevronRight } from "../icon/icons";
import { Kbd } from "../kbd/Kbd";
import { OPTION, PLACE, POPUP } from "../popup/popup";

/** One row of a menu: something to do, an address, a switch, more rows, a title, or "line". */
export type MenuItem =
  | "line"
  | { title: string }
  | {
      label: ReactNode;
      hint?: ReactNode;
      icon?: ReactNode;
      onChoose?: () => void;
      href?: string;
      kind?: "danger";
      /** Keys that do the same, shown at the end: "mod+d". The app listens to them. */
      keys?: string;
      /** Makes it a row that is on or off and keeps the menu open. */
      isOn?: boolean;
      isDisabled?: boolean;
      items?: readonly MenuItem[];
    };
export type MenuPiece = "popup" | "item";

/** The rows; the same in menus, context menus and split buttons. */
export function MenuItems({
  items,
  pieces,
}: {
  items: readonly MenuItem[];
  pieces?: Pieces<MenuPiece>;
}) {
  const portal = usePortal();
  return items.map((one, i) => {
    if (one === "line") return <Base.Separator key={i} data-popup-rule="" />;
    if ("title" in one)
      return (
        <div key={i} data-popup-title="" role="presentation">
          {one.title}
        </div>
      );
    const shared = { ...bit("menu-item", pieces?.item), ...OPTION, "data-kind": one.kind };
    const inside = (
      <>
        {one.icon}
        <span data-option-text="">
          {one.label}
          {one.hint && <small>{one.hint}</small>}
        </span>
        {one.keys && <Kbd keys={one.keys} />}
      </>
    );
    if (one.items)
      return (
        <Base.SubmenuRoot key={i}>
          <Base.SubmenuTrigger {...shared} disabled={one.isDisabled}>
            {inside}
            <span data-option-end="">
              <IconChevronRight />
            </span>
          </Base.SubmenuTrigger>
          <Base.Portal container={portal}>
            <Base.Positioner {...PLACE} sideOffset={2} alignOffset={-5}>
              <Base.Popup {...bit("menu", pieces?.popup)} {...POPUP}>
                <MenuItems items={one.items} pieces={pieces} />
              </Base.Popup>
            </Base.Positioner>
          </Base.Portal>
        </Base.SubmenuRoot>
      );
    if (one.isOn !== undefined)
      return (
        <Base.CheckboxItem
          key={i}
          {...shared}
          checked={one.isOn}
          onCheckedChange={() => one.onChoose?.()}
          disabled={one.isDisabled}
        >
          {inside}
          <Base.CheckboxItemIndicator data-option-end="">
            <IconCheck />
          </Base.CheckboxItemIndicator>
        </Base.CheckboxItem>
      );
    if (one.href)
      return (
        <Base.LinkItem key={i} {...shared} href={one.href} onClick={one.onChoose} closeOnClick>
          {inside}
        </Base.LinkItem>
      );
    return (
      <Base.Item key={i} {...shared} disabled={one.isDisabled} onClick={one.onChoose}>
        {inside}
      </Base.Item>
    );
  });
}
