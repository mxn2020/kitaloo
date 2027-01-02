import { contrast, type Lch, mix, onTop, pressed, readable, toHex, toLch } from "./colour";
import type { Pair, Theme } from "./types";

/** Every colour of one mode, each of them checked against what it lies on. */
export interface Colours {
  ground: string;
  paper: string;
  /** A quiet area on paper or ground, and its stronger state under the mouse. */
  fill: string;
  fillMore: string;
  /** What one writes into or what fills up: filled fields, tracks. It carries the hue of the ground. */
  well: string;
  ink: string;
  soft: string;
  /** Rules for the eye only. */
  line: string;
  /** Borders of things one can use: 3:1. */
  edge: string;
  accent: string;
  accentMore: string;
  onAccent: string;
  /** The accent as writing. */
  accentInk: string;
  /** The rim of an accent area that would vanish on the paper. */
  accentEdge: string;
  tint: string;
  onTint: string;
  good: string;
  goodInk: string;
  goodTint: string;
  onGood: string;
  warn: string;
  warnInk: string;
  warnTint: string;
  onWarn: string;
  bad: string;
  badMore: string;
  badInk: string;
  badTint: string;
  onBad: string;
  /** What lies over the page behind a window. */
  veil: string;
  shade: string;
}
interface Signal {
  fill: string;
  on: string;
  ink: string;
  tint: string;
}
const TEXT = 4.55;
const SHAPE = 3.05;

/** A ground that leaves room for writing in 7:1 and for two quiet steps in between. */
const roomy = (ground: string, isDark: boolean) =>
  readable(ground, [isDark ? "#ffffff" : "#000000"], isDark ? 9 : 10);
/**
 * A quiet area of one pure hue, as much as `part` but only while writing on it stays at `least`. Two colours are never
 * stirred together here: pink stirred into green is grey, and grey is what nobody asked for.
 */
function area(from: string, by: Lch, ink: string, least: number): string {
  const l = toLch(from).l;
  for (let much = 1; much > 0.04; much *= 0.85) {
    const out = toHex({ l: l + by.l * much, c: by.c * Math.max(0.35, much), h: by.h });
    if (contrast(ink, out) >= least) return out;
  }
  return from;
}

function groundOf(pair: Pair, isDark: boolean): string {
  if (typeof pair !== "string") return isDark ? pair.dark : pair.light;
  const given = toLch(pair);
  if (given.l < 0.5 === isDark) return pair;
  // The other mode keeps the hue; dark grounds carry a little more colour than light ones.
  return isDark
    ? toHex({ l: 0.205, c: Math.min(0.045, given.c * 1.4 + 0.004), h: given.h })
    : toHex({ l: 0.955, c: Math.min(0.03, given.c * 0.5), h: given.h });
}
function accentOf(pair: Pair, isDark: boolean, paper: string): string {
  if (typeof pair !== "string") return isDark ? pair.dark : pair.light;
  if (!isDark) return pair;
  return contrast(pair, paper) >= SHAPE ? pair : readable(pair, [paper], 4);
}
const pick = (pair: Pair | undefined, isDark: boolean, otherwise: string) =>
  pair === undefined
    ? otherwise
    : typeof pair === "string"
      ? pair
      : isDark
        ? pair.dark
        : pair.light;

export function coloursOf(theme: Theme, isDarkMode: boolean): Colours {
  const { colour, shape } = theme;
  const base = groundOf(colour.ground, isDarkMode);
  // What counts is the ground itself: a blueprint stays deep blue by day, so its writing is white then too.
  const isDark = toLch(base).l < 0.55;
  const ground = roomy(base, isDark);
  const g = toLch(ground);
  const ownPaper = typeof colour.paper === "string" ? undefined : colour.paper;
  const lifted = toHex({
    // Nearly white on any light ground: half-way between, a strong ground gives paper like cardboard.
    l: isDark ? g.l + 0.05 : Math.min(1, Math.max(0.985, g.l + 0.045)),
    c: isDark ? g.c : g.c * 0.2,
    h: g.h,
  });
  const given = typeof colour.paper === "string" && toLch(colour.paper).l > 0.5 !== isDark;
  const paper = roomy(
    given ? (colour.paper as string) : pick(ownPaper, isDarkMode, lifted),
    isDark,
  );

  const inkBase = toHex({ l: isDark ? 0.95 : 0.22, c: Math.min(0.035, g.c + 0.008), h: g.h });
  const inkGiven = pick(
    typeof colour.ink === "string" && isDark ? undefined : colour.ink,
    isDarkMode,
    inkBase,
  );
  const both = [ground, paper];
  const first = readable(inkGiven, both, 9);
  // From the stronger of the two, so that a quiet area is seen on both of them.
  const from = contrast(first, ground) < contrast(first, paper) ? ground : paper;
  // A ground without a hue takes a breath of the accent's, so that nothing looks like an empty form.
  const raw = accentOf(colour.accent, isDarkMode, paper);
  const own = g.c > 0.006 ? g : { ...toLch(raw), c: 0.012 };
  const way = isDark ? 1 : -1;
  /** A step away from `base` in the hue of the ground, a little more colourful the further it goes. */
  const step = (base: string, by: number, least: number) =>
    area(
      base,
      { l: way * by, c: Math.min(Math.max(0.13, own.c), own.c * (1 + by * 4)), h: own.h },
      first,
      least,
    );
  const fill = step(from, isDark ? 0.07 : 0.045, 7.6);
  const fillMore = step(from, isDark ? 0.13 : 0.09, 7.05);
  const well = step(paper, isDark ? 0.045 : 0.03, 7.6);
  const all = [ground, paper, fill, fillMore, well];
  const ink = readable(first, all, 7);
  /** Writing and rims between ink and paper keep the hue of the ink; stirred, they would be grey. */
  const between = (part: number) => {
    const grey = toLch(mix(ink, paper, part));
    const { c, h } = toLch(ink);
    return toHex({ l: grey.l, c: Math.min(0.06, Math.max(grey.c, c)), h: c > 0.004 ? h : own.h });
  };
  const soft = readable(between(0.3), all, TEXT);
  const lines = shape?.lines ?? "clear";
  const edge = lines === "ink" ? ink : readable(between(0.5), [ground, paper, fill], SHAPE);
  // See-through, so that a rule fits on whatever it crosses.
  const line = lines === "ink" ? ink : `${ink}${lines === "quiet" ? "1f" : "33"}`;
  const p = toLch(paper);

  const signal = (pair: Pair | undefined, otherwise: Pair, writing?: string): Signal => {
    const one = pick(pair, isDarkMode, pick(otherwise, isDark, ""));
    const { c, h } = toLch(one);
    // Paper as blue as a blueprint stays blue: another hue on it would be mud.
    const hue = p.c > 0.1 ? p.h : h;
    // Yellow bears much colour and still looks like paper; mint and sky shout early.
    const most = Math.max(0.036, 0.04 + 0.022 * Math.cos(((h - 60) * Math.PI) / 180));
    const much = { l: isDark ? 0.085 : -0.05, c: Math.max(p.c, Math.min(most, c * 0.5)), h: hue };
    const tint = area(paper, much, ink, 7.05);
    const words = readable(pair || isDark ? one : (writing ?? one), [...all, tint], TEXT);
    return { fill: one, on: onTop(one), ink: words, tint };
  };
  const accent = raw;
  const main = signal({ light: accent, dark: accent }, accent);
  const good = signal(colour.good, { light: "#147a48", dark: "#5fce94" });
  // Amber is amber only while it is light; its writing is a burnt orange and not a brown.
  const warn = signal(colour.warn, { light: "#f5a524", dark: "#f7b545" }, "#a84300");
  const bad = signal(colour.bad, { light: "#c3261f", dark: "#ff8a7a" });
  const isSeen = Math.min(contrast(accent, paper), contrast(accent, ground)) >= SHAPE;
  const night = toHex({ l: isDark ? 0.08 : 0.2, c: Math.min(0.04, g.c), h: g.h });
  // A shadow takes the colour of what it falls on.
  const shade = isDark ? night : toHex({ l: 0.3, c: Math.min(0.1, g.c * 1.6), h: g.h });
  return {
    ground,
    paper,
    fill,
    fillMore,
    well,
    ink,
    soft,
    line,
    edge,
    accent,
    accentMore: pressed(accent, main.on),
    onAccent: main.on,
    accentInk: main.ink,
    accentEdge: isSeen ? accent : readable(mix(accent, ink, 0.45), [ground, paper], SHAPE),
    tint: main.tint,
    onTint: readable(ink, [main.tint], 7),
    good: good.fill,
    goodInk: good.ink,
    goodTint: good.tint,
    onGood: good.on,
    warn: warn.fill,
    warnInk: warn.ink,
    warnTint: warn.tint,
    onWarn: warn.on,
    bad: bad.fill,
    badMore: pressed(bad.fill, bad.on),
    badInk: bad.ink,
    badTint: bad.tint,
    onBad: bad.on,
    veil: `${night}${isDark ? "b3" : "73"}`,
    shade,
  };
}

/** Pairs that must be readable, for the check script and the theme editor: name, colour, ground, least contrast. */
export function pairsOf(c: Colours): readonly [string, string, string, number][] {
  const grounds = {
    ground: c.ground,
    paper: c.paper,
    fill: c.fill,
    fillMore: c.fillMore,
    well: c.well,
  };
  const out: [string, string, string, number][] = [];
  for (const [name, ground] of Object.entries(grounds)) {
    out.push([`ink on ${name}`, c.ink, ground, 7], [`soft on ${name}`, c.soft, ground, 4.5]);
    out.push([`accent writing on ${name}`, c.accentInk, ground, 4.5]);
    out.push([`bad writing on ${name}`, c.badInk, ground, 4.5]);
    out.push([`good writing on ${name}`, c.goodInk, ground, 4.5]);
    out.push([`warn writing on ${name}`, c.warnInk, ground, 4.5]);
  }
  out.push(
    ["writing on accent", c.onAccent, c.accent, 4.5],
    ["writing on accent, mouse over", c.onAccent, c.accentMore, 4.5],
    ["writing on bad", c.onBad, c.bad, 4.5],
    ["writing on bad, mouse over", c.onBad, c.badMore, 4.5],
    ["writing on good", c.onGood, c.good, 4.5],
    ["writing on warn", c.onWarn, c.warn, 4.5],
    ["writing on tint", c.onTint, c.tint, 4.5],
    ["accent writing on tint", c.accentInk, c.tint, 4.5],
    ["good on its tint", c.goodInk, c.goodTint, 4.5],
    ["warn on its tint", c.warnInk, c.warnTint, 4.5],
    ["bad on its tint", c.badInk, c.badTint, 4.5],
    ["control border on paper", c.edge, c.paper, 3],
    ["control border on ground", c.edge, c.ground, 3],
    ["accent rim on paper", c.accentEdge, c.paper, 3],
  );
  return out;
}
