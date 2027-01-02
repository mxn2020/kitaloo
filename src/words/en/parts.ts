import { enBasic } from "./basic";
import { enCopy } from "./copy";
import { enDate } from "./date";
import { enFew } from "./few";

/** English words of the single parts, all together: what a translation has to cover. */
export const enParts = { ...enBasic, ...enDate, ...enCopy, ...enFew } as const;
