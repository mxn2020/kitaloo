import { esAccount } from "./es/account";
import { esParts } from "./es/parts";
import { esSections } from "./es/sections";
import { esSets } from "./es/sets";
import { esSite } from "./es/site";
import { esWork } from "./es/work";
import type { Words } from "./types";

/** All words in Spanish: `<Kit words={es} language="es">`. */
export const es: Words = {
  ...esParts,
  ...esSets,
  ...esSections,
  ...esAccount,
  ...esWork,
  ...esSite,
};
