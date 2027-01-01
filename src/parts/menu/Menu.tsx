import {
  cloneElement,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  useState,
} from "react";
import type { Pieces } from "../../core/Bit";
import { useOpener } from "../popup/useOpener";
import type { MenuItem, MenuPiece } from "./items";
import { MenuSheet } from "./MenuSheet";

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
  const opener = useOpener();
  const [isLast, setIsLast] = useState(false);
  const { anchor, press } = opener;
  const own = trigger.props.onClick as ((event: MouseEvent<HTMLElement>) => void) | undefined;
  /** The focus goes back first, so that a window opened by a row gives it back to the button too. */
  const end = (then?: () => void) => {
    anchor?.focus({ preventScroll: true });
    opener.close();
    then?.();
  };
  return (
    <>
      {cloneElement(trigger, {
        ...press,
        onPointerDown: (event: Parameters<typeof press.onPointerDown>[0]) => {
          setIsLast(false);
          press.onPointerDown(event);
        },
        onClick: (event: MouseEvent<HTMLElement>) => {
          own?.(event);
          press.onClick(event);
        },
        onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
          const isUp = event.key === "ArrowUp";
          setIsLast(isUp);
          if (!isUp && event.key !== "ArrowDown") return;
          event.preventDefault();
          opener.open(event.currentTarget, true);
        },
        "aria-haspopup": "menu",
        "aria-expanded": anchor !== null,
        "data-popup-open": anchor ? "" : undefined,
      })}
      {anchor && (
        <MenuSheet
          {...{ items, anchor, side, align, pieces }}
          first={opener.byKeys ? (isLast ? "last" : "first") : "none"}
          label={anchor.getAttribute("aria-label") ?? anchor.textContent ?? ""}
          isHeld={opener.isHeld}
          onBack={end}
          onEnd={end}
          onLeave={opener.close}
        />
      )}
    </>
  );
}
