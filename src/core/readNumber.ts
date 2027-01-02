/** What stands between thousands and before the cents. */
const marksOf = (language: string | undefined) => {
  const parts = new Intl.NumberFormat(language).formatToParts(12345.6);
  const mark = (type: string) => parts.find((one) => one.type === type)?.value ?? ".";
  return [mark("group"), mark("decimal")] as const;
};
/**
 * An amount with the marks of another language: "240,50" in English, "240.50" in German. Read by the language alone it
 * would silently be a hundred times as much. undefined: nothing foreign in it.
 */
export function readForeign(text: string, language: string | undefined): number | undefined {
  const [group, decimal] = marksOf(language);
  if (group !== "." && group !== ",") return undefined;
  const at = text.lastIndexOf(group);
  const before = text.slice(0, at);
  const digits = /^\d*/.exec(text.slice(at + 1))?.[0] ?? "";
  // "1,250" is a thousand and more, "1,250,000" too. "1.240,50" and "240,5" are not written like that.
  const isForeign = before.includes(decimal)
    ? /\d/.test(digits)
    : !before.includes(group) && digits.length > 0 && digits.length !== 3;
  if (at < 0 || !isForeign || !/\d/.test(before)) return undefined;
  const sign = /[-−]/.test(before) ? -1 : 1;
  return sign * Number(`${before.replace(/\D/g, "")}.${digits}`);
}

/**
 * A number as people type it, in the marks of the language or of another one. undefined: it is none.
 */
export function numberIn(text: string, language: string | undefined): number | undefined {
  const typed = text.replace(/[\s€$£%]/g, "");
  if (!/^[-−]?[\d.,'’]*\d[.,]?$/.test(typed)) return undefined;
  const [group, decimal] = marksOf(language);
  const plain = typed
    .replaceAll(group, "")
    .replace(/['’]/g, "")
    .replace(decimal, ".")
    .replace("−", "-");
  return readForeign(typed, language) ?? (Number.isNaN(Number(plain)) ? undefined : Number(plain));
}
