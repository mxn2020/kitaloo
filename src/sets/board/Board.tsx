import { Fragment, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { IconGrip } from "../../parts/icon/icons";
import { enWork } from "../../words/en/work";
import { useWords } from "../../words/useWords";
import { type BoardColumn, type BoardMove, moveCard } from "./types";
import { useCarry } from "./useCarry";

export interface BoardProps<T> {
  /** What the board is about, for screen readers. */
  label: string;
  columns: readonly BoardColumn<T>[];
  /** Gets the new columns, and the move alone for a server. */
  onChange: (columns: readonly BoardColumn<T>[], move: BoardMove) => void;
  idOf: (item: T) => string;
  /** The name of a card, for screen readers. */
  nameOf: (item: T) => string;
  /** What stands on a card. */
  children: (item: T) => ReactNode;
  /** false: the card goes back, and a sentence says so. */
  canMove?: (move: BoardMove) => boolean;
  level?: 2 | 3 | 4;
  className?: string;
  pieces?: Pieces<"root" | "column" | "card" | "grip">;
}
/**
 * Work in columns: cards go from one to the next by mouse, by finger at the grip, or by keys, and every step is read
 * aloud. On phones the columns lie side by side and snap.
 *
 * @example
 * <Board label="Repairs" columns={columns} onChange={setColumns} idOf={(r) => r.id} nameOf={(r) => r.bike}>
 *   {(r) => r.bike}
 * </Board>
 */
export function Board<T>(props: BoardProps<T>) {
  const { label, columns, onChange, idOf, nameOf, children, canMove, level = 3, pieces } = props;
  const say = useWords(enWork);
  const help = useId();
  const box = useRef<HTMLDivElement>(null);
  const [news, setNews] = useState("");
  const wantsFocus = useRef<string | null>(null);
  const Title = `h${level}` as const;
  const titleOf = (id: string) => columns.find((one) => one.id === id)?.title ?? "";
  const nameById = (id: string) => {
    const card = columns.flatMap((one) => one.items).find((one) => idOf(one) === id);
    return card === undefined ? "" : nameOf(card);
  };
  const tell = (
    key: "board.lifted" | "board.moved" | "board.dropped" | "board.back" | "board.refused",
    move: BoardMove,
  ) => {
    const others = columns.find((one) => one.id === move.to)?.items ?? [];
    const all = others.filter((one) => idOf(one) !== move.id).length + 1;
    setNews(
      say(key, { name: nameById(move.id), column: titleOf(move.to), n: move.index + 1, all }),
    );
  };
  const { carry, grab, drag, press, end } = useCarry({
    box,
    columns,
    idOf,
    tell: (one, move) => tell(`board.${one}`, move),
    drop: ({ id, from, to, index }) => {
      const move = { id, from, to, index };
      if (canMove && !canMove(move)) return tell("board.refused", move);
      tell("board.dropped", move);
      wantsFocus.current = id;
      onChange(moveCard(columns, move, idOf), move);
    },
  });
  // In its new column the card is a new element; the keys stay with it.
  useEffect(() => {
    const id = wantsFocus.current;
    if (id === null) return;
    wantsFocus.current = null;
    box.current
      ?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"] [data-k="board-grip"]`)
      ?.focus({ preventScroll: true });
  }, [columns]);
  return (
    <>
      <Bit
        k="board"
        ref={box}
        role="group"
        aria-label={label}
        className={props.className}
        data-carrying={carry ? "" : undefined}
        piece={pieces?.root}
      >
        {columns.map((column) => {
          const isOver = carry?.to === column.id;
          const count = column.items.length;
          const isFull = column.most !== undefined && count > column.most;
          let place = 0;
          const line = <li data-k="board-line" aria-hidden="true" />;
          return (
            <Bit
              as="section"
              key={column.id}
              k="board-column"
              data-id={column.id}
              data-over={isOver || undefined}
              aria-label={column.title}
              piece={pieces?.column}
            >
              <header data-k="board-head">
                <Title>{column.title}</Title>
                <span
                  data-k="board-count"
                  data-full={isFull || undefined}
                  title={
                    column.most === undefined
                      ? say("board.cards", { n: count })
                      : say("board.full", { n: count, most: column.most })
                  }
                >
                  {column.most === undefined ? count : `${count}/${column.most}`}
                </span>
                {column.after}
              </header>
              <ul data-k="board-cards" data-many={count > 60 || undefined}>
                {column.items.map((item) => {
                  const id = idOf(item);
                  const isCarried = carry?.id === id;
                  const isHere = isOver && !isCarried && carry.index === place;
                  if (!isCarried) place++;
                  return (
                    <Fragment key={id}>
                      {isHere && line}
                      <Bit
                        as="li"
                        k="board-card"
                        data-id={id}
                        data-lifted={isCarried || undefined}
                        data-held={(isCarried && carry.isHeld) || undefined}
                        style={
                          isCarried && carry.isHeld
                            ? { transform: `translate(${carry.x}px, ${carry.y}px)` }
                            : undefined
                        }
                        piece={pieces?.card}
                      >
                        <div data-k="board-body">{children(item)}</div>
                        <Bit
                          as="button"
                          type="button"
                          k="board-grip"
                          aria-label={say("board.grip", { name: nameOf(item) })}
                          aria-describedby={help}
                          aria-pressed={isCarried}
                          onPointerDown={(event) => grab(event, column.id, id)}
                          onPointerMove={drag}
                          onPointerUp={() => carry?.isHeld && end(true)}
                          onPointerCancel={() => end(false)}
                          onKeyDown={(event) => press(event, column.id, id)}
                          onBlur={() => isCarried && !carry.isHeld && end(false)}
                          piece={pieces?.grip}
                        >
                          <IconGrip />
                        </Bit>
                      </Bit>
                    </Fragment>
                  );
                })}
                {isOver && carry.index >= place && line}
                {!count && !isOver && <li data-k="board-empty">{say("board.empty")}</li>}
              </ul>
              {column.foot}
            </Bit>
          );
        })}
      </Bit>
      <span id={help} hidden>
        {say("board.help")}
      </span>
      <span data-k="board-news" role="status" aria-live="assertive">
        {news}
      </span>
    </>
  );
}
