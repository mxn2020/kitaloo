import type { enAccount } from "./en/account";
import type { enParts } from "./en/parts";
import type { enSections } from "./en/sections";
import type { enSets } from "./en/sets";
import type { enSite } from "./en/site";
import type { enWork } from "./en/work";

/** Languages with more forms than one and many (Arabic, Polish) add "rows.two", "rows.few" and so on. */
type Forms = `${string}.${"zero" | "two" | "few" | "many"}`;
/** The same keys in another language: a missing or misspelled one does not compile. */
export type Same<T> = { readonly [K in keyof T]: string } & { readonly [K in Forms]: string };
/** All words of the kit. Your own language needs exactly these. */
export type Words = Same<
  typeof enParts &
    typeof enSets &
    typeof enSections &
    typeof enAccount &
    typeof enWork &
    typeof enSite
>;
