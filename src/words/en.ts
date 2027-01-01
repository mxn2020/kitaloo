import { enAccount } from "./en/account";
import { enParts } from "./en/parts";
import { enSections } from "./en/sections";
import { enSets } from "./en/sets";
import type { Words } from "./types";

/** All English words: the place to start a translation from. The parts bring theirs themselves. */
export const en: Words = { ...enParts, ...enSets, ...enSections, ...enAccount };
