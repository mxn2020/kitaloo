import { Bit, type Pieces } from "../../core/Bit";
import { enParts } from "../../words/en/parts";
import { useWords } from "../../words/useWords";
import { IconButton } from "../icon-button/IconButton";
import { IconArrowLeft, IconArrowRight } from "../icon/icons";

export interface PagesProps {
  /** The page one is on, from 1. */
  page: number;
  /** How many there are. */
  all: number;
  onChange: (page: number) => void;
  className?: string;
  pieces?: Pieces<"root" | "page">;
}
/** Which numbers are shown: first, last, here and its neighbours; 0 is a gap. */
export function pagesShown(page: number, all: number): number[] {
  if (all <= 7) return Array.from({ length: all }, (_, i) => i + 1);
  const from = Math.max(2, Math.min(page - 1, all - 4));
  const to = Math.min(all - 1, Math.max(page + 1, 5));
  const middle = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return [1, ...(from > 2 ? [0] : []), ...middle, ...(to < all - 1 ? [0] : []), all];
}
/**
 * Leads through pages of a list. In a narrow place the numbers give way to "Page 3 of 12".
 *
 * @example
 * <Pages page={page} all={12} onChange={setPage} />
 */
export function Pages({ page, all, onChange, className, pieces }: PagesProps) {
  const say = useWords(enParts);
  if (all < 2) return null;
  return (
    <Bit
      as="nav"
      k="pages"
      aria-label={say("pages.label")}
      className={className}
      piece={pieces?.root}
    >
      <IconButton
        label={say("pages.previous")}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <IconArrowLeft />
      </IconButton>
      <span data-k="pages-numbers">
        {pagesShown(page, all).map((one, i) =>
          one === 0 ? (
            <span key={`gap${i}`} data-k="pages-gap">
              …
            </span>
          ) : (
            <Bit
              as="button"
              type="button"
              key={one}
              k="page"
              aria-label={say("pages.at", { n: one, all })}
              aria-current={one === page ? "page" : undefined}
              onClick={() => onChange(one)}
              piece={pieces?.page}
            >
              {one}
            </Bit>
          ),
        )}
      </span>
      <span data-k="pages-short">{say("pages.at", { n: page, all })}</span>
      <IconButton
        label={say("pages.next")}
        disabled={page >= all}
        onClick={() => onChange(page + 1)}
      >
        <IconArrowRight />
      </IconButton>
    </Bit>
  );
}
