import { type PointerEvent, useRef } from "react";

/** Sweeping a sheet back to its edge with a finger. Far enough, or quick enough, closes it. */
export function useSwipe(side: "start" | "end" | "bottom", onClose: () => void) {
  const from = useRef<{ x: number; y: number; at: number; isOn: boolean } | null>(null);
  const isDown = side === "bottom";
  /** How far it went towards its edge. */
  const wayOf = (event: PointerEvent<HTMLElement>) => {
    const start = from.current;
    if (!start) return 0;
    if (isDown) return event.clientY - start.y;
    const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
    return (event.clientX - start.x) * ((side === "end") !== isRtl ? 1 : -1);
  };
  const end = (event: PointerEvent<HTMLElement>, isLeft: boolean) => {
    const box = event.currentTarget;
    const start = from.current;
    const way = wayOf(event);
    from.current = null;
    if (!start?.isOn) return;
    delete box.dataset.swiping;
    box.style.transform = "";
    const size = isDown ? box.offsetHeight : box.offsetWidth;
    if (isLeft && (way > size * 0.35 || (way > 24 && way / (Date.now() - start.at) > 0.5)))
      onClose();
  };
  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      const on = event.target as Element;
      if (event.pointerType === "mouse" || !event.currentTarget.contains(on)) return;
      // What scrolls or is written in keeps its finger.
      if (on.closest("input, textarea, [role=slider], [data-k=sheet-body]") && isDown) return;
      if (on.closest("input, textarea, [role=slider]")) return;
      from.current = { x: event.clientX, y: event.clientY, at: Date.now(), isOn: false };
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const start = from.current;
      const box = event.currentTarget;
      if (!start) return;
      const way = wayOf(event);
      if (!start.isOn) {
        if (way < 8) return;
        start.isOn = true;
        box.setPointerCapture(event.pointerId);
        box.dataset.swiping = "";
      }
      const isBack = !isDown && (getComputedStyle(box).direction === "rtl") !== (side === "start");
      const to = Math.max(0, way) * (isBack ? -1 : 1);
      box.style.transform = isDown ? `translateY(${to}px)` : `translateX(${to}px)`;
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => end(event, true),
    onPointerCancel: (event: PointerEvent<HTMLElement>) => end(event, false),
  };
}
