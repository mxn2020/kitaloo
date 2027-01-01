/** A sentence from the source: what stands in backticks there is code here. */
export function Rich({ text }: { text: string }) {
  return text.split("`").map((one, i) => (i % 2 ? <code key={i}>{one}</code> : one));
}
