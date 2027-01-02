import type { Theme } from "../types";

/** A snack bar at noon: wide heavy letters, thick keys that go down, lime on a cold counter. */
export const counter: Theme = {
  name: "Counter",
  colour: {
    accent: "#c8f03c",
    ground: { light: "#e9ece5", dark: "#171a15" },
    paper: { light: "#ffffff", dark: "#252a21" },
    ink: { light: "#11140f", dark: "#f1f4ec" },
    bad: { light: "#c42d18", dark: "#ff8370" },
  },
  type: {
    body: '"Archivo Variable", Archivo, "Arial Nova", Arial, sans-serif',
    headWeight: 900,
    headWidth: 125,
    headTrack: -0.035,
    scale: 1.3,
    strong: 700,
  },
  shape: { corner: 4, cornerBox: 4, border: 2, lines: "ink", icon: 2.5, iconEnds: "square" },
  space: { unit: 4, control: 44 },
  depth: "plate",
  motion: { speed: 1.5, curve: "straight" },
  looks: {
    button: "plate",
    field: "box",
    tabs: "box",
    card: "box",
    table: "cards",
    list: "cards",
    badge: "solid",
    frame: "top",
    head: "band",
  },
  vars: { "--k-page-head-ground": "var(--k-accent)", "--k-page-head-ink": "var(--k-on-accent)" },
};
