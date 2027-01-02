import { frAccount } from "./fr/account";
import { frParts } from "./fr/parts";
import { frSections } from "./fr/sections";
import { frSets } from "./fr/sets";
import { frSite } from "./fr/site";
import { frWork } from "./fr/work";
import type { Words } from "./types";

/** All words in French: `<Kit words={fr} language="fr">`. */
export const fr: Words = {
  ...frParts,
  ...frSets,
  ...frSections,
  ...frAccount,
  ...frWork,
  ...frSite,
};
