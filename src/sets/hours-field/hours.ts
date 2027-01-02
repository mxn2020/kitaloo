/** From and to in 24 hours: ["09:00", "18:00"]. */
export type TimeSpan = readonly [from: string, to: string];
/** 1 is Monday, 7 is Sunday. */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;
/** The open times of each day; no entry or an empty one means closed. Two spans on a day leave a break between them. */
export type Hours = Readonly<Partial<Record<Weekday, readonly TimeSpan[]>>>;

export const WEEK: readonly Weekday[] = [1, 2, 3, 4, 5, 6, 7];
/** Every time has to be later than the one before it. */
export const isDayWrong = (spans: readonly TimeSpan[] = []): boolean =>
  spans.flat().some((time, i, all) => !time || (i > 0 && time <= (all[i - 1] ?? "")));
/**
 * Is any day wrong? For `check` of `useForm`.
 *
 * @example
 * check: (v) => ({ hours: areHoursWrong(v.hours) && "Look at the opening hours again" })
 */
export const areHoursWrong = (hours: Hours): boolean => WEEK.some((day) => isDayWrong(hours[day]));
const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const clock = (all: number) =>
  `${String(Math.floor(all / 60)).padStart(2, "0")}:${String(all % 60).padStart(2, "0")}`;
/** Cuts an hour out of the middle, at a whole hour. */
export function withBreak([from, to]: TimeSpan): readonly TimeSpan[] {
  const middle = Math.round((minutes(from) + minutes(to)) / 120 - 0.5) * 60;
  return [
    [from, clock(middle)],
    [clock(middle + 60), to],
  ];
}
