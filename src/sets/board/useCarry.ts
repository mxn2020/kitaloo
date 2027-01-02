import { type KeyboardEvent, type PointerEvent, type RefObject, useRef, useState } from "react";
import type { BoardColumn, BoardMove } from "./types";

export interface Carry extends BoardMove {
  isHeld: boolean;
  x: number;
  y: number;
}
type News = "lifted" | "moved" | "dropped" | "back";
interface Options<T> {
  box: RefObject<HTMLElement | null>;
  columns: readonly BoardColumn<T>[];
  idOf: (item: T) => string;
  tell: (news: News, carry: BoardMove) => void;
  drop: (move: BoardMove) => void;
}
const EDGE = 56;
/** Carrying a card: by pointer or by keys. The card stays in its column until it is dropped, a line shows where it falls. */
export function useCarry<T>({ box, columns, idOf, tell, drop }: Options<T>) {
  const [carry, setCarry] = useState<Carry | null>(null);
  const start = useRef({ x: 0, y: 0 });
  const indexOf = (column: string, id: string) =>
    columns.find((one) => one.id === column)?.items.findIndex((one) => idOf(one) === id) ?? 0;
  /** How many cards the column has without the carried one. */
  const roomIn = (column: string, id: string) =>
    columns.find((one) => one.id === column)?.items.filter((one) => idOf(one) !== id).length ?? 0;

  const end = (isKept: boolean) => {
    if (!carry) return;
    setCarry(null);
    if (!isKept) return tell("back", carry);
    const isSame = carry.from === carry.to && carry.index === indexOf(carry.from, carry.id);
    if (isSame) return tell("back", carry);
    drop(carry);
  };
  /** Which column lies under the pointer, and before which card. */
  const find = (x: number, y: number, id: string): Pick<BoardMove, "to" | "index"> | null => {
    const all = [...(box.current?.querySelectorAll<HTMLElement>('[data-k="board-column"]') ?? [])];
    const column = all.find((one) => {
      const { left, right } = one.getBoundingClientRect();
      return x >= left && x <= right;
    });
    if (!column) return null;
    const cards = [...column.querySelectorAll<HTMLElement>('[data-k="board-card"]')].filter(
      (one) => one.dataset.id !== id,
    );
    const index = cards.filter((one) => {
      const { top, height } = one.getBoundingClientRect();
      return top + height / 2 < y;
    }).length;
    return { to: column.dataset.id ?? "", index };
  };
  const grab = (event: PointerEvent<HTMLElement>, from: string, id: string) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = { x: event.clientX, y: event.clientY };
    setCarry({ id, from, to: from, index: indexOf(from, id), isHeld: true, x: 0, y: 0 });
  };
  const drag = (event: PointerEvent<HTMLElement>) => {
    if (!carry?.isHeld || !box.current) return;
    const { clientX: x, clientY: y } = event;
    const { left, right } = box.current.getBoundingClientRect();
    // Near an edge the board or the page comes along.
    if (x < Math.max(0, left) + EDGE) box.current.scrollBy(-14, 0);
    if (x > Math.min(window.innerWidth, right) - EDGE) box.current.scrollBy(14, 0);
    if (y < EDGE) window.scrollBy(0, -12);
    if (y > window.innerHeight - EDGE) window.scrollBy(0, 12);
    const place = find(x, y, carry.id) ?? { to: carry.to, index: carry.index };
    setCarry({ ...carry, ...place, x: x - start.current.x, y: y - start.current.y });
  };
  const press = (event: KeyboardEvent<HTMLElement>, from: string, id: string) => {
    const isCarried = carry?.id === id;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (isCarried) return end(true);
      const next = { id, from, to: from, index: indexOf(from, id), isHeld: false, x: 0, y: 0 };
      setCarry(next);
      return tell("lifted", next);
    }
    if (!isCarried || !carry) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      return end(false);
    }
    const isRight = getComputedStyle(event.currentTarget).direction === "rtl";
    const side = { ArrowLeft: isRight ? 1 : -1, ArrowRight: isRight ? -1 : 1 }[event.key];
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!side && !step) return;
    event.preventDefault();
    const at = columns.findIndex((one) => one.id === carry.to);
    const to = columns[Math.min(columns.length - 1, Math.max(0, at + (side ?? 0)))]?.id ?? carry.to;
    const index = Math.min(roomIn(to, id), Math.max(0, carry.index + (step ?? 0)));
    const next = { ...carry, to, index };
    setCarry(next);
    tell("moved", next);
    box.current
      ?.querySelectorAll('[data-k="board-column"]')
      [columns.findIndex((one) => one.id === to)]?.scrollIntoView({
        block: "nearest",
        inline: "nearest",
      });
  };
  return { carry, grab, drag, press, end };
}
