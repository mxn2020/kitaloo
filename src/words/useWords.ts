import { useMemo } from "react";
import { useKit } from "../core/context";

type Values = Readonly<Record<string, string | number>>;
/** Keys that exist as "rows.one" and "rows.other" are asked for as "rows" with a number `n`. */
type Base<K extends string> = K extends `${infer B}.${"one" | "other"}` ? B : K;
export type Say<K extends string> = (key: Base<K>, values?: Values) => string;

const rules = new Map<string, Intl.PluralRules>();
function countOf(language: string, n: number): string {
  let rule = rules.get(language);
  if (!rule) rules.set(language, (rule = new Intl.PluralRules(language)));
  return rule.select(n);
}

/**
 * Words come from outside: the Kit's words first, then the English ones the part brings. `{name}` is filled in; `n`
 * chooses between one and many as the language does.
 */
export function useWords<K extends string>(english: Readonly<Record<K, string>>): Say<K> {
  const { words, language } = useKit();
  return useMemo(() => {
    const own = english as Readonly<Record<string, string>>;
    const find = (key: string) => words[key] ?? own[key];
    return (key, values) => {
      const n = values?.n;
      const text =
        (typeof n === "number" ? find(`${key}.${countOf(language, n)}`) : undefined) ??
        find(key) ??
        find(`${key}.other`) ??
        key;
      if (!values) return text;
      return text.replace(/\{(\w+)\}/g, (whole, name: string) => {
        const value = values[name];
        if (value === undefined) return whole;
        return typeof value === "number" ? value.toLocaleString(language) : value;
      });
    };
  }, [words, language, english]);
}
