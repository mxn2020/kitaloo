import type { Theme } from "../types";

/** A desk with index cards: folder tabs, pink blotting paper, a cobalt pen, headings in a news serif, and on each card the red rule under its title. */
export const indexCards: Theme = {
  name: "Index cards",
  colour: {
    accent: { light: "#1b3fc4", dark: "#a9bcff" },
    ground: { light: "#f4c6cf", dark: "#2b121b" },
    paper: { light: "#fffdfb", dark: "#3c1f2a" },
    ink: { light: "#1a1d33", dark: "#fbeaee" },
    bad: { light: "#c01f3f", dark: "#ff9aa6" },
  },
  type: {
    body: '"Instrument Sans Variable", "Instrument Sans", system-ui, sans-serif',
    head: '"Newsreader Variable", Newsreader, Georgia, serif',
    size: 16,
    scale: 1.36,
    headWeight: 480,
    headTrack: -0.032,
  },
  shape: { corner: 7, cornerBox: 9, lines: "quiet", icon: 1.75 },
  space: { unit: 4, control: 42 },
  depth: "soft",
  looks: {
    button: "solid",
    field: "fill",
    tabs: "folder",
    card: "box",
    table: "lines",
    list: "cards",
    badge: "tint",
    frame: "top",
    head: "plain",
  },
  vars: {
    "--k-card-head-rule": "1.5px solid light-dark(#e8899b, #a04c61)",
    "--k-card-head-pad": "12px",
    "--k-place-on-ground": "var(--k-paper)",
    "--k-place-on-ink": "var(--k-accent-ink)",
    "--k-place-on-shadow": "var(--k-shadow-control)",
  },
};
