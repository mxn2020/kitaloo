import type { enAccount } from "./en/account";
import type { enParts } from "./en/parts";
import type { enSections } from "./en/sections";
import type { enSets } from "./en/sets";

/** The same keys in another language: a missing or misspelled one does not compile. */
export type Same<T> = { readonly [K in keyof T]: string };
/** All words of the kit. Your own language needs exactly these. */
export type Words = Same<typeof enParts & typeof enSets & typeof enSections & typeof enAccount>;
