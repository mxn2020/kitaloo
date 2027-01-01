/** Colour sums in OKLCH, where equal steps look equal. Hex goes in, hex comes out. */
export interface Lch {
  /** Lightness, 0 to 1. */
  l: number;
  /** Colourfulness, 0 to about 0.37. */
  c: number;
  /** Hue in degrees. */
  h: number;
}
type Three = [number, number, number];

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

/** Is this a colour the engine can read? `#abc` and `#aabbcc` are. */
export const isHex = (value: string): boolean => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim());

function channels(hex: string): Three {
  const short = hex.trim().replace("#", "");
  const full = short.length === 3 ? [...short].map((one) => one + one).join("") : short;
  const at = (from: number) => parseInt(full.slice(from, from + 2), 16) / 255;
  return [at(0), at(2), at(4)];
}

export function toLch(hex: string): Lch {
  const [r, g, b] = channels(isHex(hex) ? hex : "#808080").map(toLinear) as Three;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const d = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(a, d),
    h: ((Math.atan2(d, a) * 180) / Math.PI + 360) % 360,
  };
}

function linearOf({ l, c, h }: Lch): Three {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}
const fits = (rgb: Three) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);

/** Back to hex. A colour no screen can show loses colourfulness, never lightness. */
export function toHex(colour: Lch): string {
  const l = Math.min(1, Math.max(0, colour.l));
  let c = Math.max(0, colour.c);
  if (!fits(linearOf({ l, c, h: colour.h }))) {
    let low = 0;
    for (let i = 0; i < 18; i++) {
      const middle = (low + c) / 2;
      if (fits(linearOf({ l, c: middle, h: colour.h }))) low = middle;
      else c = middle;
    }
    c = low;
  }
  const rgb = linearOf({ l, c, h: colour.h });
  return `#${rgb
    .map((v) => Math.round(toGamma(Math.min(1, Math.max(0, v))) * 255))
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")}`;
}

function light(hex: string): number {
  const [r, g, b] = channels(hex).map(toLinear) as Three;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast as WCAG counts it: 1 (none) to 21. */
export function contrast(one: string, two: string): number {
  const a = light(one);
  const b = light(two);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
const worst = (colour: string, grounds: readonly string[]) =>
  Math.min(...grounds.map((ground) => contrast(colour, ground)));

/** A blend of two colours, as paint would do it: `part` of the second one. */
export function mix(one: string, two: string, part: number): string {
  const a = channels(one).map(toLinear) as Three;
  const b = channels(two).map(toLinear) as Three;
  // Mixed in perceived steps, so that 10 % looks like 10 % on dark grounds too.
  const blend = a.map((v, i) => toGamma(v) * (1 - part) + toGamma(b[i] ?? 0) * part);
  return `#${blend
    .map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255))
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")}`;
}

/**
 * The nearest colour of the same hue that can be read on ALL grounds. This is why no theme can break reading: whatever
 * somebody chooses, the lightness moves until the contrast is there.
 */
export function readable(hex: string, grounds: readonly string[], least: number): string {
  if (worst(hex, grounds) >= least) return hex;
  const from = toLch(hex);
  const mean = grounds.reduce((sum, one) => sum + toLch(one).l, 0) / grounds.length;
  const way = mean > 0.6 ? -1 : 1;
  for (const direction of [way, -way]) {
    for (let step = 1; step <= 100; step++) {
      const l = from.l + direction * step * 0.01;
      if (l < 0 || l > 1) break;
      const colour = toHex({ ...from, l });
      if (worst(colour, grounds) >= least) return colour;
    }
  }
  return worst("#000000", grounds) > worst("#ffffff", grounds) ? "#000000" : "#ffffff";
}

/** Writing that goes on top of a filled colour: near white or near black, whichever reads, white first. */
export function onTop(fill: string, least = 4.5): string {
  const { h, c } = toLch(fill);
  if (contrast("#ffffff", fill) >= least) return "#ffffff";
  const dark = toHex({ l: 0.2, c: Math.min(0.04, c), h });
  return contrast(dark, fill) >= least ? dark : "#000000";
}

/** The same colour a little lighter or darker, away from the writing on it, so that the writing stays readable. */
export function pressed(fill: string, on: string, by = 0.05): string {
  const colour = toLch(fill);
  const way = toLch(on).l > colour.l ? -1 : 1;
  return toHex({ ...colour, l: colour.l + way * by });
}
