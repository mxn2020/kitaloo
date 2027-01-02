import type { Theme } from "../types";

/** The built-in look: a model kit in its box. Cool moulded grey, one mustard part, clear rims. */
export const sprue: Theme = {
  name: "Sprue",
  colour: {
    accent: { light: "#f4b61a", dark: "#f0b429" },
    ground: { light: "#e6eaec", dark: "#20272b" },
    paper: { light: "#ffffff", dark: "#2b3439" },
    ink: { light: "#17212b", dark: "#edf1f2" },
  },
  type: {
    body: '"Schibsted Grotesk Variable", "Schibsted Grotesk", system-ui, sans-serif',
    headWeight: 800,
    headTrack: -0.03,
    scale: 1.24,
  },
  shape: { corner: 5, cornerBox: 8, lines: "clear", icon: 2 },
  space: { unit: 4, control: 40 },
  depth: "soft",
  looks: {
    button: "solid",
    field: "box",
    tabs: "line",
    card: "box",
    table: "lines",
    list: "lines",
    badge: "tint",
    frame: "side",
    head: "plain",
  },
  // The even figures of this font leave holes around points.
  vars: { "--k-numbers": "normal" },
};
