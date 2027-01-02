import type { Theme } from "../types";

/** A street party: pills, big friendly letters, plum and sun, and everything springs a little. */
export const carnival: Theme = {
  name: "Carnival",
  colour: {
    accent: { light: "#7a2fc4", dark: "#cda2f7" },
    ground: { light: "#ffe3a3", dark: "#2a1d40" },
    paper: { light: "#fffaf0", dark: "#39294f" },
    ink: { light: "#2a1246", dark: "#fbf2ff" },
    good: { light: "#077464", dark: "#4fd8c3" },
    warn: { light: "#9a4b00", dark: "#ffc352" },
    bad: { light: "#c42a3c", dark: "#ff8b97" },
  },
  type: {
    body: '"Figtree Variable", Figtree, "Avenir Next", system-ui, sans-serif',
    head: '"Gabarito Variable", Gabarito, "Avenir Next", system-ui, sans-serif',
    size: 18,
    scale: 1.32,
    weight: 450,
    headWeight: 800,
    headTrack: -0.02,
  },
  shape: { corner: 999, cornerBox: 30, border: 2, lines: "quiet", icon: 2.5 },
  space: { unit: 5, control: 52 },
  depth: "flat",
  motion: { speed: 0.9, curve: "spring" },
  looks: {
    button: "solid",
    field: "box",
    tabs: "box",
    card: "fill",
    table: "cards",
    list: "cards",
    badge: "solid",
    frame: "page",
    head: "centre",
  },
  vars: {
    "--k-text-area-corner": "26px",
    "--k-file-drop-corner": "30px",
    "--k-card-ground": "var(--k-paper)",
    "--k-table-card-corner": "26px",
  },
};
