import { itAccount } from "./it/account";
import { itParts } from "./it/parts";
import { itSections } from "./it/sections";
import { itSets } from "./it/sets";
import { itSite } from "./it/site";
import { itWork } from "./it/work";
import type { Words } from "./types";

/** All words in Italian: `<Kit words={it} language="it">`. */
export const it: Words = {
  ...itParts,
  ...itSets,
  ...itSections,
  ...itAccount,
  ...itWork,
  ...itSite,
};
