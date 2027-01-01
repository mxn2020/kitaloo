import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { IconGrip } from "../../parts/icon/icons";
import { enSets } from "../../words/en/sets";
import { useWords } from "../../words/useWords";

export interface SortableListProps<T> {
  items: readonly T[];
  onChange: (items: readonly T[]) => void;
  idOf: (item: T) => string;
  /** The name of an item, for screen readers. */
  nameOf: (item: T) => string;
  children: (item: T, index: number) => ReactNode;
  /** What the list is. */
  label: string;
  className?: string;
  pieces?: Pieces<"root" | "item" | "grip">;
}
interface Lift {
  id: string;
  from: number;
  /** Where it would fall now. */
  to: number;
  /** Pixels away from its place, when a pointer carries it. */
  shift: number;
  height: number;
}
const moved = <T,>(items: readonly T[], from: number, to: number): T[] => {
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};
/**
 * A list to put in order: by mouse, by finger at the grip (the page still scrolls elsewhere), or by keys. Each step is
 * read aloud, and Escape puts the item back.
 *
 * @example
 * <SortableList label="Chapters" items={chapters} onChange={setChapters} idOf={(c) => c.id} nameOf={(c) => c.title}>
 *   {(c) => c.title}
 * </SortableList>
 */
export function SortableList<T>(props: SortableListProps<T>) {
  const { items, onChange, idOf, nameOf, children, label, className, pieces } = props;
  const say = useWords(enSets);
  const help = useId();
  const list = useRef<HTMLUListElement>(null);
  const middles = useRef<readonly number[]>([]);
  const startY = useRef(0);
  const [lift, setLift] = useState<Lift | null>(null);
  const [news, setNews] = useState("");
  const all = items.length;
  const tell = (key: "sort.lifted" | "sort.moved" | "sort.dropped", item: T, to: number) =>
    setNews(say(key, { name: nameOf(item), n: to + 1, all }));

  const grab = (event: PointerEvent<HTMLButtonElement>, item: T, from: number) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const boxes = [...(list.current?.children ?? [])].map((one) => one.getBoundingClientRect());
    middles.current = boxes.map((one) => one.top + one.height / 2 + window.scrollY);
    startY.current = event.clientY + window.scrollY;
    const gap = (boxes[1]?.top ?? 0) - (boxes[0]?.bottom ?? 0);
    setLift({
      id: idOf(item),
      from,
      to: from,
      shift: 0,
      height: (boxes[from]?.height ?? 0) + Math.max(0, gap),
    });
  };
  const drag = (event: PointerEvent) => {
    if (!lift || !middles.current.length) return;
    const shift = event.clientY + window.scrollY - startY.current;
    const middle = (middles.current[lift.from] ?? 0) + shift;
    const others = middles.current.filter((_, i) => i !== lift.from);
    const to = others.filter((one) => one < middle).length;
    // Near the edge of the screen the page comes along.
    if (event.clientY < 60) window.scrollBy(0, -12);
    if (event.clientY > window.innerHeight - 60) window.scrollBy(0, 12);
    setLift({ ...lift, shift, to });
  };
  const drop = (isKept: boolean) => {
    const item = lift && items[lift.from];
    if (!lift || !item) return setLift(null);
    setLift(null);
    middles.current = [];
    if (!isKept) return setNews(say("sort.back", { name: nameOf(item) }));
    tell("sort.dropped", item, lift.to);
    if (lift.to !== lift.from) onChange(moved(items, lift.from, lift.to));
  };
  const press = (event: KeyboardEvent, item: T, index: number) => {
    const isCarried = lift?.id === idOf(item);
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (isCarried) return drop(true);
      const height = (list.current?.children[index] as HTMLElement | undefined)?.offsetHeight ?? 0;
      setLift({ id: idOf(item), from: index, to: index, shift: 0, height });
      return tell("sort.lifted", item, index);
    }
    if (!isCarried) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      return drop(false);
    }
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const to = Math.min(all - 1, Math.max(0, lift.to + step));
    setLift({ ...lift, to });
    tell("sort.moved", item, to);
  };
  const shiftOf = (index: number): number => {
    if (!lift) return 0;
    if (index === lift.from)
      return middles.current.length ? lift.shift : (lift.to - lift.from) * lift.height;
    if (index > lift.from && index <= lift.to) return -lift.height;
    return index < lift.from && index >= lift.to ? lift.height : 0;
  };
  return (
    <>
      <Bit
        as="ul"
        k="sortable"
        ref={list}
        aria-label={label}
        className={className}
        piece={pieces?.root}
      >
        {items.map((item, i) => {
          const isCarried = lift?.id === idOf(item);
          const shift = shiftOf(i);
          return (
            <Bit
              as="li"
              key={idOf(item)}
              k="sortable-item"
              data-lifted={isCarried || undefined}
              data-moving={lift !== null || undefined}
              data-held={(isCarried && middles.current.length > 0) || undefined}
              style={shift ? { transform: `translateY(${shift}px)` } : undefined}
              piece={pieces?.item}
            >
              <Bit
                as="button"
                type="button"
                k="sortable-grip"
                piece={pieces?.grip}
                aria-label={say("sort.grip", { name: nameOf(item) })}
                aria-describedby={help}
                aria-pressed={isCarried}
                onPointerDown={(event) => grab(event, item, i)}
                onPointerMove={drag}
                onPointerUp={() => middles.current.length && drop(true)}
                onPointerCancel={() => drop(false)}
                onKeyDown={(event) => press(event, item, i)}
                onBlur={() => isCarried && !middles.current.length && drop(true)}
              >
                <IconGrip />
              </Bit>
              <div data-k="sortable-body">{children(item, i)}</div>
            </Bit>
          );
        })}
      </Bit>
      <span id={help} hidden>
        {say("sort.help")}
      </span>
      <span data-k="sortable-news" role="status" aria-live="assertive">
        {news}
      </span>
    </>
  );
}
