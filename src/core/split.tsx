import { Fragment, type ReactNode } from "react";

/** Letters that are one sound: nothing is parted inside them. */
const SOUND = /^(?:sch|ch|ck|ph|th|st|sp|qu|\p{L})/iu;
const VOWEL = /^[aeiouyäöüáàâéèêëíìîïóòôúùûýõã]/i;

/**
 * Where a long word may be parted when it has to: before a sound that a vowel follows, as near the middle as there is
 * one, with four letters at the least before it and three behind it. So "Ersatzteillager" becomes "Ersatz-teillager" and never
 * "Ersatzteillage-r". -1: there is no such place.
 */
export function partOf(word: string): number {
  let best = -1;
  for (let at = 1; at <= word.length - 3;) {
    const sound = SOUND.exec(word.slice(at))?.[0] ?? " ";
    const isPlace =
      at >= 4 && !VOWEL.test(sound) && sound !== " " && VOWEL.test(word.slice(at + sound.length));
    if (isPlace && Math.abs(at - word.length / 2) < Math.abs(best - word.length / 2)) best = at;
    at += sound.length;
  }
  return best;
}
/** All the pieces a word may fall into, each of three letters or more. */
export function piecesOf(word: string): string[] {
  const at = word.length < 8 ? -1 : partOf(word);
  return at < 0 ? [word] : [...piecesOf(word.slice(0, at)), ...piecesOf(word.slice(at))];
}
/**
 * A short label for a narrow place. The hyphen is drawn by the CSS and only where the line really ends, so the text
 * itself stays as it is, for readers, for copying and for searching.
 */
export const parted = (label: string): ReactNode =>
  label.split(/(?<=[\s-])/).flatMap((word, i) =>
    piecesOf(word).map((piece, n) => (
      <Fragment key={`${i}.${n}`}>
        {n > 0 && <i data-k="part" />}
        {piece}
      </Fragment>
    )),
  );
