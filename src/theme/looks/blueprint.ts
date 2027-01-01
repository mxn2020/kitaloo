import type { Theme } from "../types";

/** A drawing for the workshop: one width of letter, every cell ruled, no corners, nothing floats. */
export const blueprint: Theme = {
  name: "Blueprint",
  colour: {
    accent: { light: "#1d49a8", dark: "#ffe27a" },
    ground: { light: "#f4f7fc", dark: "#123a7c" },
    paper: { light: "#ffffff", dark: "#16438c" },
    ink: { light: "#143069", dark: "#f0f5ff" },
    bad: { light: "#b0251b", dark: "#ffc0b5" },
    good: { light: "#17704a", dark: "#a5f0c5" },
    warn: { light: "#8d5200", dark: "#ffd58a" },
  },
  type: {
    body: '"Martian Mono Variable", "Martian Mono", ui-monospace, Menlo, monospace',
    size: 13,
    scale: 1.2,
    weight: 350,
    strong: 600,
    headWeight: 400,
    headTrack: -0.05,
    headWidth: 87,
    line: 1.55,
  },
  shape: { corner: 0, cornerBox: 0, border: 1, lines: "ink", icon: 1.5, iconEnds: "square" },
  space: { unit: 3, control: 32 },
  depth: "flat",
  motion: { speed: 2, curve: "straight" },
  looks: {
    button: "line",
    field: "box",
    tabs: "folder",
    card: "box",
    table: "grid",
    badge: "line",
    frame: "side",
    head: "plain",
  },
};
