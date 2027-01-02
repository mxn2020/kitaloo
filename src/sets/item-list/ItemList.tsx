import { createContext, type MouseEvent, type ReactNode, use } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { useLook } from "../../core/context";
import { fit } from "../../core/fit";
import { Button } from "../../parts/button/Button";
import { Skeleton } from "../../parts/skeleton/Skeleton";
import type { PartLooks } from "../../theme/types";
import { enBasic } from "../../words/en/basic";
import { useWords } from "../../words/useWords";

type Kind = "rows" | "tiles";
const Around = createContext<{ kind: Kind; level: 2 | 3 | 4 }>({ kind: "rows", level: 3 });

export interface ItemListProps {
  /** What the list holds, for screen readers: "Invoices". */
  label: string;
  /** `Item`s. */
  children?: ReactNode;
  /** rows: one below the other · tiles: side by side with a picture above */
  kind?: Kind;
  /** How it is drawn. Default: from the theme. */
  look?: PartLooks["list"];
  /** It is being fetched: rows in the shape of what comes, unless some are there already. */
  isLoading?: boolean;
  /** How many shapes to show while it is fetched. Default 4. */
  waits?: number;
  /** Stands there when there is nothing: an `EmptyState`. */
  empty?: ReactNode;
  /** There are more: a button below fetches them. */
  onMore?: () => void;
  /** Words on that button: "Show 20 more". */
  moreLabel?: string;
  isMoreBusy?: boolean;
  /** Level of the titles in the page. Default 3. */
  level?: 2 | 3 | 4;
  className?: string;
  pieces?: Pieces<"root" | "list" | "more">;
}
/**
 * A list of things to open: one below the other, or as tiles with pictures. It knows its four states: on its way,
 * nothing there, there, and more to fetch. For columns and sorting take `DataTable`.
 *
 * @example
 * <ItemList label="Invoices" isLoading={!invoices} empty={<EmptyState title="No invoices yet" />}>
 *   {invoices?.map((one) => <Item key={one.id} title={one.customer} note={one.day} href={`/invoices/${one.id}`} />)}
 * </ItemList>
 */
export function ItemList(props: ItemListProps) {
  const { label, children, kind = "rows", isLoading, waits = 4, empty, level = 3 } = props;
  const { onMore, moreLabel, isMoreBusy, className, pieces } = props;
  const say = useWords(enBasic);
  const look = useLook("list", props.look, "lines");
  const isBare = !children || (Array.isArray(children) && !children.flat().some(Boolean));
  if (isBare && !isLoading) return <>{empty}</>;
  return (
    <Bit
      k="item-list"
      data-kind={kind}
      data-look={look}
      className={className}
      aria-busy={isLoading || undefined}
      piece={pieces?.root}
    >
      {isBare && (
        <span data-k="item-wait" role="status">
          {say("loading")}
        </span>
      )}
      <Bit
        as="ul"
        k="items"
        // A list without marks is no list any more for some screen readers, unless it says so.
        role="list"
        aria-label={label}
        aria-hidden={isBare || undefined}
        piece={pieces?.list}
      >
        <Around value={{ kind, level }}>
          {isBare
            ? Array.from({ length: waits }, (_, i) => (
                <li key={i} data-k="item">
                  {kind === "tiles" && <Skeleton kind="box" height="8rem" />}
                  <Skeleton lines={2} width="min(100%, 16rem)" />
                </li>
              ))
            : children}
        </Around>
      </Bit>
      {onMore && !isBare && (
        <Bit k="items-more" piece={pieces?.more}>
          <Button onClick={onMore} isBusy={isMoreBusy}>
            {moreLabel ?? say("more")}
          </Button>
        </Bit>
      )}
    </Bit>
  );
}

export interface ItemProps {
  title: ReactNode;
  /** A second line: a day, a place, a sum. */
  note?: ReactNode;
  /** Where it leads. The whole row can be pressed, and it stays a real link for new tabs. */
  href?: string;
  /** Instead of an address: what happens when it is chosen. */
  onChoose?: () => void;
  /** An icon or a face in a row; the picture of a tile. */
  picture?: ReactNode;
  /** State beside the title: a `Badge`. */
  badge?: ReactNode;
  /** Buttons of its own at the end: a star, a menu. They work apart from the row. */
  actions?: ReactNode;
  /** The one that is open beside the list. */
  isHere?: boolean;
  className?: string;
  pieces?: Pieces<"root" | "title" | "note" | "picture" | "actions">;
}
/**
 * One thing in an `ItemList`.
 *
 * @example
 * <Item title="Harbour Ltd." note="Due on Friday" href="/invoices/12" badge={<Badge kind="warn">Due</Badge>} />
 */
export function Item(props: ItemProps) {
  const { title, note, href, onChoose, picture, badge, actions, isHere, className, pieces } = props;
  const { level } = use(Around);
  const shared = { "data-k": "item-link", "aria-current": isHere || undefined } as const;
  const choose = (event: MouseEvent) => {
    // With an address as well, new tabs stay the browser's business.
    if (href && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
    event.preventDefault();
    onChoose?.();
  };
  return (
    <Bit
      as="li"
      k="item"
      data-here={isHere || undefined}
      data-open={href !== undefined || onChoose ? "" : undefined}
      className={className}
      piece={pieces?.root}
    >
      {picture && (
        <Bit k="item-picture" piece={pieces?.picture}>
          {picture}
        </Bit>
      )}
      <div data-k="item-body">
        <div data-k="item-head">
          <Bit as={`h${level}`} k="item-title" style={fit(title)} piece={pieces?.title}>
            {href !== undefined ? (
              <a {...shared} href={href} onClick={onChoose && choose}>
                {title}
              </a>
            ) : onChoose ? (
              <button type="button" {...shared} onClick={onChoose}>
                {title}
              </button>
            ) : (
              title
            )}
          </Bit>
          {badge}
        </div>
        {note && (
          <Bit k="item-note" piece={pieces?.note}>
            {note}
          </Bit>
        )}
      </div>
      {actions && (
        <Bit k="item-actions" piece={pieces?.actions}>
          {actions}
        </Bit>
      )}
    </Bit>
  );
}
