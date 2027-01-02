import { enAccount } from "./en/account";
import { enParts } from "./en/parts";
import { enSections } from "./en/sections";
import { enSets } from "./en/sets";
import { enSite } from "./en/site";
import { enWork } from "./en/work";
import type { Words } from "./types";

/** All English words: the place to start a translation from. The parts bring theirs themselves. */
export const en: Words = {
  ...enParts,
  ...enSets,
  ...enSections,
  ...enAccount,
  ...enWork,
  ...enSite,
};
