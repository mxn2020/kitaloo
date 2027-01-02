import type { ReactNode } from "react";

export interface BoardColumn<T> {
  id: string;
  title: string;
  items: readonly T[];
  /** More than so many is a sign that work piles up; the number turns red, nothing is forbidden. */
  most?: number;
  /** At the end of the title row: a button or menu. */
  after?: ReactNode;
  /** Under the cards: "New card". */
  foot?: ReactNode;
}
export interface BoardMove {
  /** The id of the card. */
  id: string;
  from: string;
  to: string;
  /** Its place in the new column, counted without the card itself. */
  index: number;
}
/** The columns after a move: for `onChange`, and for a server that gets only the move. */
export function moveCard<T>(
  columns: readonly BoardColumn<T>[],
  move: BoardMove,
  idOf: (item: T) => string,
): BoardColumn<T>[] {
  const card = columns
    .find((one) => one.id === move.from)
    ?.items.find((one) => idOf(one) === move.id);
  if (card === undefined) return [...columns];
  return columns.map((one) => {
    if (one.id !== move.from && one.id !== move.to) return one;
    const items = one.items.filter((item) => idOf(item) !== move.id);
    if (one.id === move.to) items.splice(move.index, 0, card);
    return { ...one, items };
  });
}
