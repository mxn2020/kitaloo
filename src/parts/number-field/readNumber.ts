import { numberIn } from "../../core/readNumber";

/**
 * A number as people type it, in the marks of the language or of another one: for a field or a cell of your own.
 * undefined: it is none.
 *
 * @example
 * readNumber("1.250,50", "de"); // 1250.5
 */
export const readNumber = (text: string, language: string): number | undefined =>
  numberIn(text, language);
