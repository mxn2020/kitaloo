import type { Theme } from "../types";

/** The built-in look: a model kit in its box. Cool moulded grey, one mustard part, clear rims. */
export const sprue: Theme = {
  name: "Sprue",
  colour: {
    accent: { light: "#f4b61a", dark: "#f0b429" },
    ground: { light: "#e2e9ee", dark: "#1b2328" },
    paper: { light: "#ffffff", dark: "#273138" },
    ink: { light: "#17212b", dark: "#edf1f2" },
  },
  type: {
    body: '"Schibsted Grotesk Variable", "Schibsted Grotesk", system-ui, sans-serif',
    headWeight: 800,
    headTrack: -0.03,
    scale: 1.28,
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
  vars: {
    "--k-numbers": "normal",
    "--k-place-on-ground": "light-dark(#ffffff, #3b474f)",
    "--k-place-on-ink": "var(--k-ink)",
    "--k-place-on-shadow": "var(--k-shadow-card)",
  },
};
