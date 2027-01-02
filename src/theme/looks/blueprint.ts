import type { Theme } from "../types";

/** A drawing for the workshop: one width of letter, every cell ruled, no corners, nothing floats, and the squares of the sheet show through. Blue by day and by night. */
export const blueprint: Theme = {
  name: "Blueprint",
  colour: {
    accent: { light: "#ffe27a", dark: "#ffe27a" },
    ground: { light: "#1e56b4", dark: "#0e2c60" },
    paper: { light: "#245fc2", dark: "#133774" },
    ink: { light: "#ffffff", dark: "#eaf1ff" },
    bad: { light: "#ffd0c6", dark: "#ffc0b5" },
    good: { light: "#c0f7d8", dark: "#a5f0c5" },
    warn: { light: "#ffdf9e", dark: "#ffd58a" },
  },
  type: {
    body: '"Martian Mono Variable", "Martian Mono", ui-monospace, Menlo, monospace',
    size: 13,
    scale: 1.28,
    weight: 350,
    strong: 600,
    headWeight: 400,
    headTrack: -0.05,
    headWidth: 87,
    line: 1.55,
    labels: "caps",
  },
  shape: { corner: 0, cornerBox: 0, border: 1, lines: "ink", icon: 1.5, iconEnds: "square" },
  space: { unit: 3, control: 32 },
  texture: "grid",
  depth: "flat",
  motion: { speed: 2, curve: "straight" },
  looks: {
    button: "line",
    field: "box",
    tabs: "folder",
    card: "box",
    table: "grid",
    list: "lines",
    badge: "line",
    frame: "side",
    head: "plain",
  },
};
