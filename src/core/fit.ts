import { type CSSProperties, isValidElement, type ReactNode } from "react";

/** The words of a title, also when they stand inside other elements. */
function wordsOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(wordsOf).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? wordsOf(node.props.children) : " ";
}
/** How wide a word is, counted in letters like "n". */
const widthOf = (word: string): number =>
  [...word].reduce(
    (sum, one) =>
      sum +
      (/[mwMW]/.test(one) ? 1.5 : /[iljtfrI.,:'’]/.test(one) ? 0.6 : /\p{Lu}/u.test(one) ? 1.2 : 1),
    0,
  );
/**
 * For headings: `--k-fit` is the largest size at which the longest word still fits into its place, so that large letters
 * on a phone do not break "Einstellungen" in the middle. Never smaller than normal text. The CSS of the heading takes
 * the smaller one of this and its own size.
 */
export function fit(title: ReactNode): CSSProperties | undefined {
  const longest = Math.max(
    0,
    ...wordsOf(title)
      .split(/[ \n\t\u00AD/–—-]+/)
      .map(widthOf),
  );
  if (longest < 3) return undefined;
  return {
    "--k-fit": `max(var(--k-text), calc(88cqi / ${Math.round(longest * 10) / 10} / var(--k-head-letter, 0.6)))`,
  } as CSSProperties;
}
