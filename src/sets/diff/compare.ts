export interface Change {
  is: "same" | "new" | "gone";
  text: string;
}
/**
 * What changed between two lists, by the longest common row (Myers). Long texts stay quick: equal beginnings and ends
 * are set aside first, and a middle with too many differences is shown as a whole.
 */
function compareLists(before: readonly string[], after: readonly string[]): Change[] {
  let from = 0;
  while (from < before.length && from < after.length && before[from] === after[from]) from++;
  let end = 0;
  const most = Math.min(before.length, after.length) - from;
  while (end < most && before[before.length - 1 - end] === after[after.length - 1 - end]) end++;
  const a = before.slice(from, before.length - end);
  const b = after.slice(from, after.length - end);
  const out: Change[] = before.slice(0, from).map((text) => ({ is: "same", text }));
  out.push(...middle(a, b));
  out.push(...before.slice(before.length - end).map((text): Change => ({ is: "same", text })));
  return out;
}
function middle(a: readonly string[], b: readonly string[]): Change[] {
  const all = (list: readonly string[], is: Change["is"]) => list.map((text) => ({ is, text }));
  if (!a.length || !b.length || a.length * b.length > 4_000_000)
    return [...all(a, "gone"), ...all(b, "new")];
  const width = b.length + 1;
  const long = new Uint16Array((a.length + 1) * width);
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      long[i * width + j] =
        a[i] === b[j]
          ? (long[(i + 1) * width + j + 1] ?? 0) + 1
          : Math.max(long[(i + 1) * width + j] ?? 0, long[i * width + j + 1] ?? 0);
  const out: Change[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      out.push({ is: "same", text: a[i] ?? "" });
      i++;
      j++;
    } else if ((long[(i + 1) * width + j] ?? 0) >= (long[i * width + j + 1] ?? 0))
      out.push({ is: "gone", text: a[i++] ?? "" });
    else out.push({ is: "new", text: b[j++] ?? "" });
  }
  return [...out, ...all(a.slice(i), "gone"), ...all(b.slice(j), "new")];
}
/** Neighbours of the same kind become one piece. */
function joined(changes: readonly Change[], between = ""): Change[] {
  const out: Change[] = [];
  for (const one of changes) {
    const last = out.at(-1);
    if (last?.is === one.is) last.text += between + one.text;
    else out.push({ ...one });
  }
  return out;
}
const wordsOf = (text: string) => text.match(/\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu) ?? [];
/** What changed, word by word. */
export const compareWords = (before: string, after: string): Change[] =>
  joined(compareLists(wordsOf(before), wordsOf(after)));
/** What changed, line by line. */
export const compareLines = (before: string, after: string): Change[] =>
  compareLists(before.split("\n"), after.split("\n"));
