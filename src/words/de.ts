import { deAccount } from "./de/account";
import { deParts } from "./de/parts";
import { deSections } from "./de/sections";
import { deSets } from "./de/sets";
import type { Words } from "./types";

/** All words in German: `<Kit words={de} language="de">`. */
export const de: Words = { ...deParts, ...deSets, ...deSections, ...deAccount };
