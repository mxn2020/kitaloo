import { type CSSProperties, isValidElement, type ReactNode } from "react";

/** The words of a title, also when they stand inside other elements. */
function wordsOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(wordsOf).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? wordsOf(node.props.children) : " ";
}
/**
 * For headings: `--k-fit` is the largest size at which the longest word still fits into its place, so that large letters
 * on a phone do not break "Einstellungen" in the middle. Never smaller than normal text. The CSS of the heading takes
 * the smaller one of this and its own size.
 */
export function fit(title: ReactNode): CSSProperties | undefined {
  const longest = Math.max(
    0,
    ...wordsOf(title)
      .split(/[\s\u00AD/–—-]+/)
      .map((word) => word.length),
  );
  if (longest < 5) return undefined;
  return {
    "--k-fit": `max(var(--k-text), calc(88cqi / ${longest} / var(--k-head-letter, 0.6)))`,
  } as CSSProperties;
}
