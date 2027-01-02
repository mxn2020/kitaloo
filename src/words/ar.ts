import { arAccount } from "./ar/account";
import { arParts } from "./ar/parts";
import { arSections } from "./ar/sections";
import { arSets } from "./ar/sets";
import { arSite } from "./ar/site";
import { arWork } from "./ar/work";
import type { Words } from "./types";

/** All words in Arabic: `<Kit words={ar} language="ar" direction="rtl">`. */
export const ar: Words = {
  ...arParts,
  ...arSets,
  ...arSections,
  ...arAccount,
  ...arWork,
  ...arSite,
};
