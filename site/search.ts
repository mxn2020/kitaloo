import { ALSO } from "./also";

interface Named {
  name: string;
  what: string;
}
const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
/** Too common to say anything. */
const EMPTY = new Set(
  "a an the of to in on for with and or is it be at from by as how do i ein eine der die das und zu een het de en van".split(
    " ",
  ),
);
/** How well one word fits: its own name first, then other names for it, then what it does; rare words count more. */
export function searchParts<T extends Named>(list: readonly T[], words: string, most = 12): T[] {
  const all = plain(words.slice(0, 200)).split(" ").filter(Boolean);
  const telling = all.filter((one) => !EMPTY.has(one));
  // "From to" is made of nothing else, and still somebody looks for it.
  const wanted = telling.length ? telling : all.length > 1 ? all : [];
  if (!wanted.length) return [];
  const texts = list.map((one) => ({
    one,
    places: [plain(one.name), plain(ALSO[one.name] ?? ""), plain(one.what)].map((text) =>
      text.split(" "),
    ),
  }));
  const hit = (place: readonly string[], word: string): number =>
    place.includes(word)
      ? 1
      : word.length > 2 && place.some((one) => one.startsWith(word))
        ? 0.6
        : 0;
  const points = new Map<T, number>();
  for (const word of wanted) {
    const scores = texts.map(({ places: [name = [], also = [], what = []] }) =>
      Math.max(hit(name, word) * 6, hit(also, word) * 5, hit(what, word) * 2),
    );
    const found = scores.filter(Boolean).length;
    if (!found) continue;
    const rare = Math.log(1 + list.length / found);
    texts.forEach(({ one }, i) =>
      points.set(one, (points.get(one) ?? 0) + (scores[i] ?? 0) * rare),
    );
  }
  return [...points]
    .filter(([, sum]) => sum > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, most)
    .map(([one]) => one);
}
