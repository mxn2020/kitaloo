import { contrast, mix, onTop, pressed, readable, toHex, toLch } from "./colour";
import type { Pair, Theme } from "./types";

/** Every colour of one mode, each of them checked against what it lies on. */
export interface Colours {
  ground: string;
  paper: string;
  /** A quiet area on paper or ground, and its stronger state under the mouse. */
  fill: string;
  fillMore: string;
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
const TEXT = 4.55;
const SHAPE = 3.05;

/** A ground that leaves room for writing in 7:1 and for two quiet steps in between. */
const roomy = (ground: string, isDark: boolean) =>
  readable(ground, [isDark ? "#ffffff" : "#000000"], isDark ? 9 : 10);
/** Paint towards `colour`, as much as `part` but only while writing on it stays at `least`. */
function stain(from: string, colour: string, part: number, ink: string, least: number): string {
  for (let much = part; much > 0.01; much *= 0.85) {
    const out = mix(from, colour, much);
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
    l: isDark ? g.l + 0.05 : Math.min(1, g.l + 0.045),
    c: isDark ? g.c : g.c * 0.25,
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
  const fill = stain(from, first, isDark ? 0.09 : 0.065, first, 7.6);
  const fillMore = stain(from, first, isDark ? 0.17 : 0.13, first, 7.05);
  const all = [ground, paper, fill, fillMore];
  const ink = readable(first, all, 7);
  const soft = readable(mix(ink, paper, 0.3), all, TEXT);
  const lines = shape?.lines ?? "clear";
  const edge = lines === "ink" ? ink : readable(mix(ink, paper, 0.5), [ground, paper, fill], SHAPE);
  const line = lines === "ink" ? ink : mix(paper, ink, lines === "quiet" ? 0.12 : 0.2);

  const signal = (
    pair: Pair | undefined,
    lightOne: string,
    darkOne: string,
  ): { fill: string; on: string; ink: string; tint: string } => {
    const raw = pick(pair, isDarkMode, isDark ? darkOne : lightOne);
    const tint = stain(paper, raw, isDark ? 0.22 : 0.13, ink, 7.05);
    return { fill: raw, on: onTop(raw), ink: readable(raw, [...all, tint], TEXT), tint };
  };
  const accent = accentOf(colour.accent, isDarkMode, paper);
  const main = signal({ light: accent, dark: accent }, accent, accent);
  const good = signal(colour.good, "#1b7a4b", "#5fce94");
  const warn = signal(colour.warn, "#a35b00", "#f2b04b");
  const bad = signal(colour.bad, "#b9261c", "#ff8a7a");
  const isSeen = Math.min(contrast(accent, paper), contrast(accent, ground)) >= SHAPE;
  const night = toHex({ l: isDark ? 0.08 : 0.2, c: Math.min(0.04, g.c), h: g.h });
  return {
    ground,
    paper,
    fill,
    fillMore,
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
    shade: night,
  };
}

/** Pairs that must be readable, for the check script and the theme editor: name, colour, ground, least contrast. */
export function pairsOf(c: Colours): readonly [string, string, string, number][] {
  const grounds = { ground: c.ground, paper: c.paper, fill: c.fill, fillMore: c.fillMore };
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
