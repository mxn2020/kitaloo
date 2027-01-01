import { type MouseEvent, type PointerEvent, type ReactNode, useRef, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import type { MenuItem, MenuPiece } from "../menu/items";
import { MenuSheet } from "../menu/MenuSheet";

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
  const [point, setPoint] = useState<DOMRect | null>(null);
  const before = useRef<Element | null>(null);
  const finger = useRef<{ timer: ReturnType<typeof setTimeout>; x: number; y: number }>(undefined);
  const wasLong = useRef(false);
  const open = (x: number, y: number) => {
    if (!point) before.current = document.activeElement;
    setPoint(new DOMRect(x, y, 0, 0));
  };
  const end = (then?: () => void) => {
    setPoint(null);
    if (before.current instanceof HTMLElement) before.current.focus({ preventScroll: true });
    then?.();
  };
  const lift = () => clearTimeout(finger.current?.timer);
  return (
    <>
      <Bit
        k="context-area"
        className={className}
        piece={pieces?.area}
        onContextMenu={(event: MouseEvent) => {
          event.preventDefault();
          lift();
          open(event.clientX, event.clientY);
        }}
        // Not every phone tells of a long press by itself.
        onPointerDown={({ pointerType, clientX: x, clientY: y }: PointerEvent) => {
          wasLong.current = false;
          if (pointerType === "mouse") return;
          lift();
          const timer = setTimeout(() => {
            wasLong.current = true;
            open(x, y);
          }, 500);
          finger.current = { timer, x, y };
        }}
        onPointerMove={({ clientX, clientY }: PointerEvent) => {
          const from = finger.current;
          if (from && Math.hypot(clientX - from.x, clientY - from.y) > 10) lift();
        }}
        onPointerUp={lift}
        onPointerCancel={lift}
        // Letting go after a long press is no tap on what lies under the finger.
        onClickCapture={(event: MouseEvent) => {
          if (!wasLong.current) return;
          wasLong.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        {children}
      </Bit>
      {point && (
        <MenuSheet
          key={`${point.x} ${point.y}`}
          {...{ items, pieces }}
          anchor={point}
          first="none"
          onBack={end}
          onEnd={end}
          onLeave={() => setPoint(null)}
        />
      )}
    </>
  );
}
