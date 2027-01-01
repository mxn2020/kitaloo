import type { Theme } from "../types";
import { airmail } from "./airmail";
import { blueprint } from "./blueprint";
import { carnival } from "./carnival";
import { counter } from "./counter";
import { deck } from "./deck";
import { indexCards } from "./index-cards";
import { reading } from "./reading";
import { sprue } from "./sprue";

export { airmail, blueprint, carnival, counter, deck, indexCards, reading, sprue };
/** The eight looks that come along, by key. */
export const looks = {
  sprue,
  counter,
  carnival,
  reading,
  indexCards,
  deck,
  airmail,
  blueprint,
} as const satisfies Record<string, Theme>;
export type LookName = keyof typeof looks;
