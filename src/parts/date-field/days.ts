/** Days as "2027-03-09": no clock and no time zone can move them. */
export type Day = string;
const pad = (n: number, length = 2) => String(n).padStart(length, "0");
export const dayOf = (year: number, month: number, day: number): Day => {
  // Lets the calendar carry over: the 0th is the last of the month before.
  const date = new Date(Date.UTC(year, month - 1, day));
  return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
};
export const partsOf = (day: Day): [number, number, number] => {
  const [year = 2000, month = 1, date = 1] = day.split("-").map(Number);
  return [year, month, date];
};
export const isDay = (text: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(text) && dayOf(...partsOf(text)) === text;
/** The day it is where somebody sits: "2027-03-09". */
export const today = (): Day => {
  const now = new Date();
  return dayOf(now.getFullYear(), now.getMonth() + 1, now.getDate());
};
/** So many days later, or earlier with a minus. */
export const addDays = (day: Day, n: number): Day => {
  const [y, m, d] = partsOf(day);
  return dayOf(y, m, d + n);
};
/** The same day of another month, or its last one: 31 January and a month is 28 February. */
export const addMonths = (day: Day, n: number): Day => {
  const [y, m, d] = partsOf(day);
  const last = partsOf(dayOf(y, m + n + 1, 0))[2];
  return dayOf(y, m + n, Math.min(d, last));
};
const utc = (day: Day) => {
  const [y, m, d] = partsOf(day);
  return new Date(Date.UTC(y, m - 1, d));
};
/** A day in words, for running text: `sayDay("2027-03-09", "en", { dateStyle: "long" })` is "March 9, 2027". */
export const sayDay = (day: Day, language: string, style: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat(language, { ...style, timeZone: "UTC" }).format(utc(day));
const weekday = (day: Day) => utc(day).getUTCDay();

interface WeekLocale extends Intl.Locale {
  getWeekInfo?: () => { firstDay: number };
  weekInfo?: { firstDay: number };
}
/** 1 for Monday to 7 for Sunday, as the country does it; Monday when the browser does not know. */
export function firstWeekday(language: string): number {
  try {
    const locale = new Intl.Locale(language) as WeekLocale;
    return (locale.getWeekInfo?.() ?? locale.weekInfo)?.firstDay ?? 1;
  } catch {
    return 1;
  }
}
/** The days a month page shows: whole weeks. */
export function weeksOf(day: Day, first: number): Day[][] {
  const [y, m] = partsOf(day);
  const start = dayOf(y, m, 1);
  const before = (weekday(start) - (first % 7) + 7) % 7;
  const length = partsOf(dayOf(y, m + 1, 0))[2];
  const rows = Math.ceil((before + length) / 7);
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: 7 }, (_, i) => addDays(start, row * 7 + i - before)),
  );
}
/** 3 for "mar", "march" or "märz"; undefined when no month begins like that. */
const monthOf = (word: string, language: string): number | undefined =>
  Array.from({ length: 12 }, (_, i) => i + 1).find((month) =>
    (["short", "long"] as const).some((style) => {
      const name = sayDay(dayOf(2027, month, 1), language, { month: style }).toLowerCase();
      return name.startsWith(word) || word === name.replace(/\P{L}/gu, "");
    }),
  );
/**
 * Reads what people type: 2027-03-09, 9.3.27, 3/9/2027, 9 3, 9 March 2027; the order is that of the language. A year of two digits is
 * one of the last century when it would otherwise lie after `max` or more than twenty years ahead: 7.4.88 is 1988.
 */
export function readDay(text: string, language: string, max?: Day): Day | undefined {
  const typed = text.trim();
  if (isDay(typed)) return typed;
  const numbers = typed.match(/\d+/g)?.map(Number);
  if (!numbers) return undefined;
  const order = new Intl.DateTimeFormat(language, { dateStyle: "short", timeZone: "UTC" })
    .formatToParts(new Date(0))
    .map((one) => one.type)
    .filter((type) => type === "day" || type === "month" || type === "year");
  // "Mar 9, 2027": the month is a word, as the field itself writes it.
  const word = /\p{L}{3,}/u.exec(typed.toLowerCase())?.[0];
  const named = word ? monthOf(word, language) : 0;
  if (named === undefined) return undefined;
  if (named) numbers.splice(order.indexOf("month"), 0, named);
  const wanted = numbers.length === 2 ? order.filter((one) => one !== "year") : order;
  if (numbers.length !== wanted.length) return undefined;
  const found = Object.fromEntries(wanted.map((type, i) => [type, numbers[i]]));
  const now = partsOf(today())[0];
  const given = found.year ?? now;
  const inYear = (year: number): Day =>
    `${pad(year, 4)}-${pad(found.month ?? 0)}-${pad(found.day ?? 0)}`;
  const isShort = given < 100;
  const late = inYear(isShort ? 2000 + given : given);
  const isPast = isShort && (2000 + given > now + 20 || (max !== undefined && late > max));
  const day = isPast ? inYear(1900 + given) : late;
  return isDay(day) ? day : undefined;
}
