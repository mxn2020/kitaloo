import { nlAccount } from "./nl/account";
import { nlParts } from "./nl/parts";
import { nlSections } from "./nl/sections";
import { nlSets } from "./nl/sets";
import { nlSite } from "./nl/site";
import { nlWork } from "./nl/work";
import type { Words } from "./types";

/** All words in Dutch: `<Kit words={nl} language="nl">`. */
export const nl: Words = {
  ...nlParts,
  ...nlSets,
  ...nlSections,
  ...nlAccount,
  ...nlWork,
  ...nlSite,
};
