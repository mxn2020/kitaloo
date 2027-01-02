import type { ReactNode } from "react";
import { Bit, type Pieces } from "../../core/Bit";
import { Button } from "../../parts/button/Button";
import { Link } from "../../parts/link/Link";
import { SearchField } from "../../parts/search-field/SearchField";
import { PageHead } from "../../sections/page-head/PageHead";
import { enSite } from "../../words/en/site";
import { useWords } from "../../words/useWords";

export interface NotFoundProps {
  title?: ReactNode;
  children?: ReactNode;
  /** Where "To the start" leads. Default "/". */
  homeHref?: string;
  /** Pages that are nearly called like that; `nearest` finds them. */
  near?: readonly { label: ReactNode; href: string }[];
  /** With it a search field appears. */
  onSearch?: (words: string) => void;
  actions?: ReactNode;
  className?: string;
  pieces?: Pieces<"root">;
}
/** How many letters must change to make one word of the other. */
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(
        (row[j] ?? 0) + 1,
        (next[j - 1] ?? 0) + 1,
        (row[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    row = next;
  }
  return row[b.length] ?? a.length;
}
/**
 * The names most like a wrong one: for "Perhaps you were looking for". Nothing that is only a little alike.
 *
 * @example
 * nearest("buton", ["button", "banner", "badge"]) // ["button"]
 */
export function nearest(wrong: string, names: readonly string[], most = 3): string[] {
  const text = wrong.toLowerCase().slice(0, 60);
  if (!text) return [];
  return names
    .map((name) => {
      const other = name.toLowerCase();
      const isInside = text.length > 2 && (other.includes(text) || text.includes(other));
      return { name, far: isInside ? 0.5 : distance(text, other) };
    })
    .filter((one) => one.far <= Math.max(1, Math.min(4, Math.floor(text.length / 3))))
    .sort((a, b) => a.far - b.far)
    .slice(0, most)
    .map((one) => one.name);
}
/**
 * For addresses that lead nowhere. It says so, and helps on: the start, a search, pages with nearly that name. The
 * server should answer with status 404 as well, or search engines keep the address.
 *
 * @example
 * <NotFound near={[{ label: "Invoices", href: "/invoices" }]} onSearch={search} />
 */
export function NotFound(props: NotFoundProps) {
  const { title, children, homeHref = "/", near = [], onSearch, actions, className } = props;
  const say = useWords(enSite);
  return (
    <Bit k="not-found" className={className} piece={props.pieces?.root}>
      <PageHead
        title={title ?? say("gone.title")}
        lead={children ?? say("gone.text")}
        actions={
          <>
            {actions}
            <Button kind="main" href={homeHref}>
              {say("gone.home")}
            </Button>
          </>
        }
      />
      {near.length > 0 && (
        <div data-k="not-found-near">
          <p>{say("gone.near")}</p>
          <ul>
            {near.map((one) => (
              <li key={one.href}>
                <Link href={one.href}>{one.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {onSearch && (
        <SearchField
          label={say("gone.search")}
          isLabelHidden={false}
          onSearch={(words) => words.trim() && onSearch(words.trim())}
        />
      )}
    </Bit>
  );
}
