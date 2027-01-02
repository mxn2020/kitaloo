/** Times and languages that cannot be read must never break a page: then nothing is written, or English counts. */
const known = new Map<string, string>();
/** "de_AT" and "DE-at" become "de-AT"; what is no language becomes English. */
export function readLanguage(tag: string): string {
  let right = known.get(tag);
  if (right === undefined) {
    try {
      right = Intl.getCanonicalLocales(tag.trim().replaceAll("_", "-"))[0] ?? "en";
    } catch {
      right = "en";
    }
    known.set(tag, right);
  }
  return right;
}
export function sayWhen(
  at: Date | undefined,
  language: string,
  style: Intl.DateTimeFormatOptions,
): string {
  if (!at || Number.isNaN(at.getTime())) return "";
  return new Intl.DateTimeFormat(language, style).format(at);
}
/** For `<time dateTime>`. */
export const stampOf = (at: Date | undefined): string | undefined =>
  at && !Number.isNaN(at.getTime()) ? at.toISOString() : undefined;
/** "today", "yesterday", else the day in full; in the language, without words of our own. */
export function sayDayOf(at: Date, language: string, now = new Date()): string {
  const noon = (one: Date) => new Date(one.getFullYear(), one.getMonth(), one.getDate(), 12);
  const away = Math.round((noon(at).getTime() - noon(now).getTime()) / 86_400_000);
  if (Number.isNaN(away)) return "";
  if (away === 0 || away === -1)
    return new Intl.RelativeTimeFormat(language, { numeric: "auto" }).format(away, "day");
  const isThisYear = at.getFullYear() === now.getFullYear();
  return sayWhen(at, language, {
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(isThisYear ? {} : { year: "numeric" }),
  });
}
