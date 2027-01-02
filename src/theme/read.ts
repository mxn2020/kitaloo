import { isHex } from "./colour";
import type { PartLooks, Theme } from "./types";

type Loose = Record<string, unknown>;
const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** Letters, numbers and the signs CSS values need; nothing that could load a file or end the declaration. */
const isSafe = (value: unknown, most = 200): value is string =>
  typeof value === "string" &&
  value.length <= most &&
  /^[\w\s"'.,()#%+*/-]*$/.test(value) &&
  !/(url|image|image-set|src|element|expression)\s*\(/i.test(value);

const LOOKS: { readonly [K in keyof Required<PartLooks>]: readonly NonNullable<PartLooks[K]>[] } = {
  button: ["solid", "plate", "line", "text"],
  field: ["box", "fill", "line"],
  tabs: ["line", "box", "folder"],
  card: ["box", "fill", "bare"],
  table: ["lines", "grid", "zebra", "cards"],
  list: ["lines", "cards", "plain"],
  badge: ["tint", "line", "solid"],
  frame: ["side", "rail", "top", "page"],
  head: ["plain", "band", "centre"],
};
const NUMBERS = {
  type: {
    size: [11, 26],
    scale: [1, 1.8],
    weight: [100, 900],
    strong: [300, 1000],
    headWeight: [100, 1000],
    headTrack: [-0.1, 0.3],
    headWidth: [50, 200],
    line: [1, 2.2],
  },
  shape: { corner: [0, 999], cornerBox: [0, 80], border: [0, 8], icon: [0.5, 4] },
  space: { unit: [1, 10], control: [20, 90] },
  motion: { speed: [0, 5] },
} as const;
const CHOICES = {
  type: { labels: ["plain", "caps", "italic"] },
  shape: {
    borderStyle: ["solid", "dashed", "dotted", "double"],
    lines: ["quiet", "clear", "ink"],
    iconEnds: ["round", "square"],
  },
  motion: { curve: ["calm", "spring", "straight"] },
} as const;

function numbers(
  from: unknown,
  ranges: Readonly<Record<string, readonly [number, number]>>,
): Loose {
  const out: Loose = {};
  if (!isObject(from)) return out;
  for (const [key, [least, most]] of Object.entries(ranges)) {
    const value = from[key];
    if (typeof value === "number" && Number.isFinite(value))
      out[key] = Math.min(most, Math.max(least, value));
  }
  return out;
}
function choices(from: unknown, lists: Readonly<Record<string, readonly string[]>>): Loose {
  const out: Loose = {};
  if (!isObject(from)) return out;
  for (const [key, list] of Object.entries(lists)) {
    const value = from[key];
    if (typeof value === "string" && list.includes(value)) out[key] = value;
  }
  return out;
}
function colours(from: Loose): Loose {
  const out: Loose = {};
  for (const key of ["accent", "ground", "paper", "ink", "good", "warn", "bad"]) {
    const value = from[key];
    if (typeof value === "string" && isHex(value)) out[key] = value;
    if (!isObject(value)) continue;
    const { light, dark } = value;
    if (typeof light === "string" && typeof dark === "string" && isHex(light) && isHex(dark))
      out[key] = { light, dark };
  }
  return out;
}
/**
 * Makes a theme out of anything: a file from somebody else, an address, an answer of an AI. What does not belong there
 * is left out, numbers are kept within reason, and no value can load a file from elsewhere. Without accent and ground
 * it is no theme: then the answer is null.
 */
export function readTheme(value: unknown): Theme | null {
  if (!isObject(value) || !isObject(value.colour)) return null;
  const colour = colours(value.colour);
  if (!colour.accent || !colour.ground) return null;
  const fonts: Loose = {};
  if (isObject(value.type))
    for (const key of ["body", "head", "mono"])
      if (isSafe(value.type[key])) fonts[key] = value.type[key];
  const vars = Object.fromEntries(
    Object.entries(isObject(value.vars) ? value.vars : {})
      .filter(([name, one]) => /^--k-[\w-]{1,60}$/.test(name) && isSafe(one))
      .slice(0, 200),
  );
  const whole = choices(value, {
    depth: ["flat", "soft", "hard", "plate"],
    texture: ["none", "grid", "dots", "lines"],
  });
  // Every piece was checked above against the same names the type has.
  return {
    name: typeof value.name === "string" && value.name ? value.name.slice(0, 60) : "My look",
    colour,
    type: { ...numbers(value.type, NUMBERS.type), ...choices(value.type, CHOICES.type), ...fonts },
    shape: { ...numbers(value.shape, NUMBERS.shape), ...choices(value.shape, CHOICES.shape) },
    space: numbers(value.space, NUMBERS.space),
    ...whole,
    motion: { ...numbers(value.motion, NUMBERS.motion), ...choices(value.motion, CHOICES.motion) },
    looks: choices(value.looks, LOOKS),
    ...(Object.keys(vars).length ? { vars } : {}),
  } as unknown as Theme;
}
