import { type MouseEvent, type PointerEvent, type ReactNode, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { IconCheck, IconChevronRight } from "../icon/icons";
import { Kbd } from "../kbd/Kbd";
import { OPTION } from "../popup/popup";
import { MenuSheet } from "./MenuSheet";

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
type Row = Exclude<MenuItem, "line" | { title: string }>;
type Sub = { at: number; byKeys: boolean } | null;

interface Shared {
  pieces?: Pieces<MenuPiece> | undefined;
  isHeld?: (() => boolean) | undefined;
  onEnd: (then?: () => void) => void;
  onLeave: () => void;
  /** The open submenu of this sheet. */
  sub: Sub;
  setSub: (next: Sub) => void;
  /** Soon, unless the mouse goes elsewhere. */
  want: (at: number | null) => void;
  stay: () => void;
}
/** The rows; the same in menus, context menus and split buttons. */
export function MenuItems({ items, ...shared }: Shared & { items: readonly MenuItem[] }) {
  return items.map((one, i) => {
    if (one === "line") return <div key={i} role="separator" data-popup-rule="" />;
    if ("title" in one)
      return (
        <div key={i} data-popup-title="" role="presentation">
          {one.title}
        </div>
      );
    return <MenuRow key={i} at={i} one={one} {...shared} />;
  });
}
function MenuRow({ one, at, ...shared }: Shared & { one: Row; at: number }) {
  const { pieces, isHeld, onEnd, onLeave, sub, setSub, want, stay } = shared;
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [isAt, setIsAt] = useState(false);
  const isOpen = Boolean(one.items) && sub?.at === at;
  const isSwitch = one.isOn !== undefined && !one.items;
  const choose = (event: MouseEvent | PointerEvent) => {
    if (one.isDisabled) return event.preventDefault();
    if (one.items) return setSub({ at, byKeys: event.detail === 0 && event.type === "click" });
    if (isSwitch) return one.onChoose?.();
    // A link must still be there when the browser follows it.
    if (one.href && event.type === "click") setTimeout(() => onEnd(one.onChoose));
    else onEnd(one.onChoose);
  };
  return (
    <>
      <Bit
        as={one.href && !one.isDisabled ? "a" : "div"}
        k="menu-item"
        piece={pieces?.item}
        {...OPTION}
        {...(one.href && !one.isDisabled ? { href: one.href } : {})}
        ref={setElement}
        role={isSwitch ? "menuitemcheckbox" : "menuitem"}
        tabIndex={-1}
        data-kind={one.kind}
        data-highlighted={isAt ? "" : undefined}
        data-disabled={one.isDisabled ? "" : undefined}
        data-popup-open={isOpen ? "" : undefined}
        aria-disabled={one.isDisabled || undefined}
        aria-checked={isSwitch ? one.isOn : undefined}
        aria-haspopup={one.items ? "menu" : undefined}
        aria-expanded={one.items ? isOpen : undefined}
        onFocus={() => setIsAt(true)}
        onBlur={() => setIsAt(false)}
        onPointerMove={(event: PointerEvent) => {
          if (event.pointerType !== "mouse" || one.isDisabled) return;
          if (!isAt && !isOpen) element?.focus({ preventScroll: true });
          want(one.items ? at : null);
        }}
        onPointerUp={(event: PointerEvent) => {
          if (event.pointerType !== "mouse" || !isHeld?.()) return;
          if (one.href) element?.click();
          else choose(event);
        }}
        onClick={choose}
      >
        {one.icon}
        <span data-option-text="">
          {one.label}
          {one.hint && <small>{one.hint}</small>}
        </span>
        {one.keys && <Kbd keys={one.keys} />}
        {(one.items || (isSwitch && one.isOn)) && (
          <span data-option-end="">{one.items ? <IconChevronRight /> : <IconCheck />}</span>
        )}
      </Bit>
      {isOpen && one.items && element && (
        <MenuSheet
          items={one.items}
          anchor={element}
          first={sub?.byKeys ? "first" : "none"}
          isSub
          onBack={() => {
            setSub(null);
            element.focus({ preventScroll: true });
          }}
          {...{ onEnd, onLeave, pieces }}
          onEnter={stay}
        />
      )}
    </>
  );
}
