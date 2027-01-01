import { type KeyboardEvent, type RefObject, useLayoutEffect, useRef, useState } from "react";
import type { Piece, Pieces } from "../../core/Bit";
import { isLetter, useLetters } from "../popup/letters";
import { type Anchor, isRtl } from "../popup/lay";
import { Pop } from "../popup/Pop";
import { type MenuItem, MenuItems, type MenuPiece } from "./items";

/** Time to reach a submenu with the mouse on a slanting way over other rows. */
const WAY = 280;
interface SheetProps {
  items: readonly MenuItem[];
  anchor: Anchor;
  /** Which row has the focus at first; "none": the sheet itself. */
  first: "none" | "first" | "last";
  isSub?: boolean;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  /** One level up: a submenu closes alone. */
  onBack: () => void;
  /** Everything closes; what was chosen is done afterwards. */
  onEnd: (then?: () => void) => void;
  /** Closes without putting the focus anywhere: the person is elsewhere already. */
  onLeave: () => void;
  onEnter?: () => void;
  isHeld?: () => boolean;
  label?: string;
  pieces?: Pieces<MenuPiece>;
}
const rowsOf = (sheet: RefObject<HTMLDivElement | null>): HTMLElement[] =>
  [...(sheet.current?.children ?? [])].filter(
    (one): one is HTMLElement =>
      one instanceof HTMLElement && "option" in one.dataset && !("disabled" in one.dataset),
  );

/** One sheet of a menu with its keys: arrows, Home and End, first letters, Escape, and sideways into submenus. */
export function MenuSheet(props: SheetProps) {
  const { items, anchor, first, isSub, onBack, onEnd, onLeave, onEnter, isHeld, pieces } = props;
  const box = useRef<HTMLDivElement>(null);
  const letters = useLetters();
  const [sub, setSub] = useState<{ at: number; byKeys: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const start = useRef(first);
  useLayoutEffect(() => {
    const rows = rowsOf(box);
    const to = start.current === "last" ? rows.at(-1) : start.current === "first" ? rows[0] : null;
    (to ?? box.current)?.focus({ preventScroll: !to });
    return () => clearTimeout(timer.current);
  }, []);
  const want = (at: number | null) => {
    clearTimeout(timer.current);
    if (at === (sub?.at ?? null)) return;
    timer.current = setTimeout(
      () => setSub(at === null ? null : { at, byKeys: false }),
      sub ? WAY : 110,
    );
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const rows = rowsOf(box);
    const at = rows.indexOf(document.activeElement as HTMLElement);
    const isLeft = event.key === "ArrowLeft";
    // Keys of this sheet are not for the sheet or the window around it.
    event.stopPropagation();
    if (event.key === "Tab") return onEnd();
    if (event.key === "Escape") onBack();
    else if (isLeft || event.key === "ArrowRight") {
      const isOut = isLeft !== isRtl(event.currentTarget);
      if (isOut && isSub) onBack();
      else if (!isOut && rows[at]?.ariaHasPopup) rows[at]?.click();
    } else if (event.key === "ArrowDown") rows[(at + 1) % rows.length]?.focus();
    else if (event.key === "ArrowUp") rows.at(at <= 0 ? -1 : at - 1)?.focus();
    else if (event.key === "Home") rows[0]?.focus();
    else if (event.key === "End") rows.at(-1)?.focus();
    else if (event.key === "Enter" || (event.key === " " && !letters.isTyping())) rows[at]?.click();
    else if (isLetter(event)) {
      const names = rows.map((one) => one.querySelector("[data-option-text]")?.textContent ?? "");
      rows[letters.find(event.key, names, at)]?.focus();
    } else return;
    event.preventDefault();
  };
  return (
    <Pop
      k="menu"
      piece={pieces?.popup as Piece | undefined}
      box={box}
      anchor={anchor}
      onLeave={onLeave}
      {...(isSub
        ? { side: isRtl(anchor as Element) ? "left" : "right", gap: 2 }
        : { side: props.side, align: props.align })}
      role="menu"
      aria-label={props.label}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onPointerEnter={onEnter}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && !sub) box.current?.focus({ preventScroll: true });
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      <MenuItems
        {...{ items, pieces, isHeld, onEnd, onLeave, sub, want }}
        setSub={(next) => {
          clearTimeout(timer.current);
          setSub(next);
        }}
        stay={() => clearTimeout(timer.current)}
      />
    </Pop>
  );
}
