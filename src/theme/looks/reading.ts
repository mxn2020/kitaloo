import type { Theme } from "../types";

/** A quiet room with books: one serif, rules in place of boxes, lines to write on, navy and much margin. */
export const reading: Theme = {
  name: "Reading room",
  colour: {
    accent: { light: "#1f3a78", dark: "#b9c8f2" },
    ground: { light: "#eef2f8", dark: "#131a2e" },
    paper: { light: "#f7f9fd", dark: "#1a2340" },
    ink: { light: "#16203f", dark: "#e8ecf8" },
  },
  type: {
    body: '"Literata Variable", Literata, "Iowan Old Style", Georgia, serif',
    size: 17,
    scale: 1.28,
    headWeight: 420,
    headTrack: -0.022,
    strong: 620,
    line: 1.6,
  },
  shape: { corner: 0, cornerBox: 0, border: 1, lines: "quiet", icon: 1.25 },
  space: { unit: 5, control: 42 },
  depth: "flat",
  motion: { speed: 0.7 },
  looks: {
    button: "text",
    field: "line",
    tabs: "line",
    card: "bare",
    table: "lines",
    badge: "line",
    frame: "page",
    head: "plain",
  },
};
