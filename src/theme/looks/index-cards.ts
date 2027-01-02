import type { Theme } from "../types";

/** A desk with index cards: folder tabs, pink blotting paper, a cobalt pen, headings in a news serif, white sheets that lie loosely. */
export const indexCards: Theme = {
  name: "Index cards",
  colour: {
    accent: { light: "#1b3fc4", dark: "#a9bcff" },
    ground: { light: "#f2c9d1", dark: "#12171d" },
    paper: { light: "#ffffff", dark: "#1e2630" },
    ink: { light: "#17202b", dark: "#e9edf1" },
  },
  type: {
    body: '"Instrument Sans Variable", "Instrument Sans", system-ui, sans-serif',
    head: '"Newsreader Variable", Newsreader, Georgia, serif',
    size: 16,
    scale: 1.3,
    headWeight: 500,
    headTrack: -0.025,
  },
  shape: { corner: 8, cornerBox: 12, lines: "quiet", icon: 1.75 },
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
};
