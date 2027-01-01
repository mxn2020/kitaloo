import { useSite } from "../store";
import { de } from "./de";
import { en, type SiteWords } from "./en";
import { nl } from "./nl";

const ALL: Readonly<Record<"en" | "de" | "nl", SiteWords>> = { en, de, nl };
/** The site's own words; the kit's come from `kitaloo/words`. */
export function useSay() {
  const { language } = useSite();
  return (key: keyof SiteWords, values: Readonly<Record<string, string | number>> = {}): string =>
    ALL[language][key].replace(/\{(\w+)\}/g, (whole, name: string) =>
      String(values[name] ?? whole),
    );
}
