import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useValue } from "../../core/useValue";
import { IconChevronRight } from "../icon/icons";

export interface TreeItem {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Stands at the end of the row: a number, a badge. */
  after?: ReactNode;
  /** An empty list is a folder with nothing in it; left out, it is a leaf. */
  children?: readonly TreeItem[];
}
export interface TreeProps {
  /** What the tree holds, for screen readers. */
  label: string;
  items: readonly TreeItem[];
  /** The id of the chosen row. */
  value?: string | null;
  start?: string | null;
  onChange?: (id: string) => void;
  /** Ids that are open at the start. */
  open?: readonly string[];
  /** A folder was opened or closed; the place to fetch what is in it. */
  onOpen?: (id: string, isOpen: boolean) => void;
  className?: string;
  pieces?: Pieces<"root" | "row">;
}
interface Row {
  item: TreeItem;
  depth: number;
  parent?: string;
  at: number;
  of: number;
}
function rowsOf(
  items: readonly TreeItem[],
  open: ReadonlySet<string>,
  depth = 1,
  parent?: string,
): Row[] {
  return items.flatMap((item, i) => [
    { item, depth, parent, at: i + 1, of: items.length },
    ...(item.children && open.has(item.id) ? rowsOf(item.children, open, depth + 1, item.id) : []),
  ]);
}
/**
 * Folders in folders. Arrows walk, open and close, first letters jump, Enter chooses; only what is open is drawn, so
 * thousands of rows are no burden.
 *
 * @example
 * <Tree label="Files" items={files} value={file} onChange={show} open={["drawings"]} />
 */
export function Tree(props: TreeProps) {
  const { label, items, onOpen, className, pieces } = props;
  const [value, setValue] = useValue<string | null>(props.value, props.start ?? null, (id) => {
    if (id !== null) props.onChange?.(id);
  });
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(props.open));
  const [at, setAt] = useState<string | null>(null);
  const typed = useRef({ text: "", when: 0 });
  const box = useRef<HTMLDivElement>(null);
  const rows = rowsOf(items, open);
  const has = (id: string | null) => id !== null && rows.some((one) => one.item.id === id);
  const stop = has(at) ? at : has(value) ? value : (rows[0]?.item.id ?? null);

  const turn = (id: string, isOpen: boolean) => {
    const next = new Set(open);
    if (isOpen) next.add(id);
    else next.delete(id);
    setOpen(next);
    onOpen?.(id, isOpen);
  };
  const go = (row: Row | undefined) => {
    if (!row) return;
    setAt(row.item.id);
    const all = box.current?.querySelectorAll<HTMLElement>('[role="treeitem"]');
    all?.[rows.indexOf(row)]?.focus();
  };
  const choose = (item: TreeItem) => {
    setAt(item.id);
    setValue(item.id);
  };
  const jump = (letter: string, from: number) => {
    const now = Date.now();
    const text = (now - typed.current.when < 700 ? typed.current.text : "") + letter.toLowerCase();
    typed.current = { text, when: now };
    const first = text.length > 1 ? from : from + 1;
    const turned = [...rows.slice(first), ...rows.slice(0, first)];
    go(turned.find((one) => one.item.label.toLowerCase().startsWith(text)));
  };
  const press = (event: KeyboardEvent<HTMLElement>, row: Row, i: number) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const isRight = getComputedStyle(event.currentTarget).direction === "rtl";
    const key =
      isRight && /^Arrow(Left|Right)$/.test(event.key)
        ? event.key === "ArrowLeft"
          ? "ArrowRight"
          : "ArrowLeft"
        : event.key;
    const { item } = row;
    const isOpen = open.has(item.id);
    if (key === "ArrowDown") go(rows[i + 1]);
    else if (key === "ArrowUp") go(rows[i - 1]);
    else if (key === "Home") go(rows[0]);
    else if (key === "End") go(rows.at(-1));
    else if (key === "ArrowRight") {
      if (item.children && !isOpen) turn(item.id, true);
      else if (item.children?.length) go(rows[i + 1]);
    } else if (key === "ArrowLeft") {
      if (item.children && isOpen) turn(item.id, false);
      else go(rows.find((one) => one.item.id === row.parent));
    } else if (key === "Enter" || key === " ") choose(item);
    else if (key.length === 1) jump(key, i);
    else return;
    event.preventDefault();
  };
  return (
    <Bit
      k="tree"
      ref={box}
      role="tree"
      aria-label={label}
      className={className}
      piece={pieces?.root}
    >
      {rows.map((row, i) => {
        const { item, depth } = row;
        const isOpen = item.children && open.has(item.id);
        return (
          <Bit
            key={item.id}
            k="tree-row"
            piece={pieces?.row}
            role="treeitem"
            aria-level={depth}
            aria-posinset={row.at}
            aria-setsize={row.of}
            aria-expanded={item.children ? Boolean(isOpen) : undefined}
            aria-selected={item.id === value}
            tabIndex={item.id === stop ? 0 : -1}
            style={{ "--_depth": depth - 1 } as Record<string, number>}
            onKeyDown={(event) => press(event, row, i)}
            onFocus={() => setAt(item.id)}
            onClick={() => {
              choose(item);
              // The row of a folder opens it; to close, its arrow or a second press.
              if (item.children && (!isOpen || item.id === value)) turn(item.id, !isOpen);
            }}
          >
            <span
              data-k="tree-arrow"
              data-open={isOpen || undefined}
              aria-hidden="true"
              onClick={(event) => {
                if (!item.children) return;
                event.stopPropagation();
                turn(item.id, !isOpen);
              }}
            >
              {item.children && <IconChevronRight size="1em" />}
            </span>
            {item.icon}
            <span data-k="tree-label">{item.label}</span>
            {item.after !== undefined && <span data-k="tree-after">{item.after}</span>}
          </Bit>
        );
      })}
    </Bit>
  );
}
