import { ptAccount } from "./pt/account";
import { ptParts } from "./pt/parts";
import { ptSections } from "./pt/sections";
import { ptSets } from "./pt/sets";
import { ptSite } from "./pt/site";
import { ptWork } from "./pt/work";
import type { Words } from "./types";

/** All words in Portuguese: `<Kit words={pt} language="pt">`. */
export const pt: Words = {
  ...ptParts,
  ...ptSets,
  ...ptSections,
  ...ptAccount,
  ...ptWork,
  ...ptSite,
};
