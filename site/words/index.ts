import { type Language, useSite } from "../store";
import { en, type SiteWords } from "./en";

interface Loaded {
  site: SiteWords;
  kit: Readonly<Record<string, string>>;
}
/** English lies under everything; another language is fetched before it is shown. */
const ready: Partial<Record<Language, Loaded>> = { en: { site: en, kit: {} } };
const LOAD: Readonly<Record<Language, () => Promise<Loaded>>> = {
  en: async () => ({ site: en, kit: {} }),
  de: async () => {
    const [site, kit] = await Promise.all([import("./de"), import("kitaloo/words/de")]);
    return { site: site.de, kit: kit.de };
  },
  nl: async () => {
    const [site, kit] = await Promise.all([import("./nl"), import("kitaloo/words/nl")]);
    return { site: site.nl, kit: kit.nl };
  },
};
export async function loadWords(language: Language): Promise<void> {
  ready[language] ??= await LOAD[language]();
}
export const useKitWords = () => ready[useSite().language]?.kit ?? {};
/** The site's own words; the kit's come from `kitaloo/words`. */
export function useSay() {
  const { language } = useSite();
  const words = ready[language]?.site ?? en;
  return (key: keyof SiteWords, values: Readonly<Record<string, string | number>> = {}): string =>
    words[key].replace(/\{(\w+)\}/g, (whole, name: string) => String(values[name] ?? whole));
}
