/** Where a sheet belongs: an element, or a point (the mouse). */
export type Anchor = Element | DOMRect;
export interface Laying {
  side: "top" | "bottom" | "left" | "right";
  align: "start" | "center" | "end";
  gap: number;
}
const EDGE = 8;
const clamp = (value: number, least: number, most: number) =>
  Math.max(least, Math.min(value, most));
export const rectOf = (anchor: Anchor): DOMRect =>
  anchor instanceof Element ? anchor.getBoundingClientRect() : anchor;
export const isRtl = (at: Element): boolean => getComputedStyle(at).direction === "rtl";

/**
 * Puts a sheet beside its anchor: on the wanted side when it fits there, else on the other, never over the edge, and
 * never under the keys of a phone. Says whether the anchor can still be seen.
 */
export function lay(sheet: HTMLElement, anchor: Anchor, { side, align, gap }: Laying): boolean {
  const at = rectOf(anchor);
  const view = window.visualViewport;
  const [left, top] = [view?.offsetLeft ?? 0, view?.offsetTop ?? 0];
  const right = left + (view?.width ?? innerWidth) - EDGE;
  const bottom = top + (view?.height ?? innerHeight) - EDGE;
  const set = (name: string, value: number) => sheet.style.setProperty(name, `${value}px`);
  const isBeside = side === "left" || side === "right";
  set("--anchor-width", isBeside ? 0 : at.width);
  set("--available-width", right - left - EDGE);
  set("--available-height", bottom - top - EDGE);
  const width = sheet.offsetWidth;
  let height = sheet.offsetHeight;
  let [x, y] = [0, 0];
  if (isBeside) {
    const room = { right: right - at.right - gap, left: at.left - gap - left - EDGE };
    const other = side === "right" ? "left" : "right";
    const to = room[side] >= width || room[side] >= room[other] ? side : other;
    x = to === "right" ? at.right + gap : at.left - gap - width;
    y = at.top - 5;
  } else {
    const room = { bottom: bottom - at.bottom - gap, top: at.top - gap - top - EDGE };
    const other = side === "bottom" ? "top" : "bottom";
    const to = room[side] >= height || room[side] >= room[other] ? side : other;
    set("--available-height", Math.max(96, room[to]));
    height = sheet.offsetHeight;
    y = to === "bottom" ? at.bottom + gap : at.top - gap - height;
    const isLeft = (align === "start") !== isRtl(sheet);
    x = align === "center" ? at.left + (at.width - width) / 2 : isLeft ? at.left : at.right - width;
  }
  x = clamp(x, left + EDGE, Math.max(left + EDGE, right - width));
  y = clamp(y, top + EDGE, Math.max(top + EDGE, bottom - height));
  sheet.style.left = `${Math.round(x)}px`;
  sheet.style.top = `${Math.round(y)}px`;
  sheet.style.transformOrigin = `${Math.round(at.left + at.width / 2 - x)}px ${y < at.top ? "100%" : "0"}`;
  return (
    !at.width || (at.bottom > 0 && at.top < innerHeight && at.right > 0 && at.left < innerWidth)
  );
}
