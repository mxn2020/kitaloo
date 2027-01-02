import type { Theme } from "../types";

/** The deck of a ship at work: petrol, a narrow rail, small steps, much on one screen. */
export const deck: Theme = {
  name: "Deck",
  colour: {
    accent: { light: "#0b5468", dark: "#7dd3e4" },
    ground: { light: "#ffffff", dark: "#0f1b1e" },
    paper: { light: "#edf5f6", dark: "#17272b" },
    ink: { light: "#10262c", dark: "#e6f1f1" },
  },
  type: {
    body: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    size: 15,
    scale: 1.22,
    headWeight: 650,
    headTrack: -0.01,
    line: 1.42,
  },
  shape: { corner: 7, cornerBox: 10, border: 1, lines: "quiet", icon: 1.75 },
  space: { unit: 3, control: 34 },
  depth: "flat",
  motion: { speed: 1.6 },
  looks: {
    button: "solid",
    field: "fill",
    tabs: "box",
    card: "fill",
    table: "zebra",
    list: "plain",
    badge: "tint",
    frame: "rail",
    head: "plain",
  },
  vars: {
    // By night the rail stays deep water; a bright one would dazzle beside a dark page.
    "--k-app-frame-side-ground": "light-dark(#0b5468, #0b3b4a)",
    "--k-app-frame-side-ink": "light-dark(#ffffff, #dff3f6)",
    "--k-card-ground": "var(--k-paper)",
  },
};
