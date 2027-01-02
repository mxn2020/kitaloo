import type { Theme } from "../types";

/** A quiet room with books: one serif, rules in place of boxes, lines to write on, a green lamp and much margin. */
export const reading: Theme = {
  name: "Reading room",
  colour: {
    accent: { light: "#1d5a3c", dark: "#a8d9b4" },
    ground: { light: "#e3ebdd", dark: "#14201a" },
    paper: { light: "#f4f8f0", dark: "#1c2b23" },
    ink: { light: "#1a2a20", dark: "#e6efe6" },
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
    list: "lines",
    badge: "line",
    frame: "page",
    head: "plain",
  },
};
