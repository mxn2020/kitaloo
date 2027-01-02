import type { Theme } from "../types";

/** A letter by air: thin blue paper, dashed edges, a slab serif from a form, and a red stamp. */
export const airmail: Theme = {
  name: "Airmail",
  colour: {
    accent: { light: "#c22f3d", dark: "#ff9a9f" },
    ground: { light: "#cfe3ef", dark: "#1b2b41" },
    paper: { light: "#f6fbfe", dark: "#24374f" },
    ink: { light: "#16335b", dark: "#e3eef8" },
    bad: { light: "#8f1d52", dark: "#ffa0cb" },
  },
  type: {
    body: '"Zilla Slab", "Roboto Slab", Rockwell, Georgia, serif',
    size: 17,
    scale: 1.27,
    headWeight: 700,
    headTrack: -0.015,
    strong: 600,
    line: 1.45,
  },
  shape: { corner: 2, cornerBox: 2, border: 2, borderStyle: "dashed", lines: "clear", icon: 2 },
  space: { unit: 4, control: 44 },
  depth: "flat",
  looks: {
    button: "line",
    field: "box",
    tabs: "folder",
    card: "box",
    table: "lines",
    list: "lines",
    badge: "line",
    frame: "side",
    head: "centre",
  },
};
