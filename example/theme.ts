import type { Theme } from "kitaloo/theme";

/** A pink board with green tools by day, a green one with pink tools at night. This is all the look there is. */
export const shed: Theme = {
  name: "Shed",
  colour: {
    accent: { light: "#0b6a4d", dark: "#f7afbd" },
    ground: { light: "#f8e3e5", dark: "#10241d" },
    paper: { light: "#fffafa", dark: "#1a342b" },
    ink: { light: "#16281f", dark: "#fdeef0" },
  },
  type: {
    body: '"Archivo Variable", Archivo, "Helvetica Neue", Arial, sans-serif',
    size: 17,
    scale: 1.42,
    headWeight: 780,
    headWidth: 75,
    headTrack: -0.012,
  },
  shape: { corner: 12, cornerBox: 20, border: 1.5, lines: "quiet", icon: 2 },
  space: { unit: 4, control: 46 },
  depth: "flat",
  looks: {
    button: "solid",
    field: "fill",
    tabs: "box",
    card: "fill",
    list: "cards",
    badge: "tint",
    frame: "top",
    head: "plain",
  },
  vars: {
    "--k-sign-in-height": "auto",
    "--k-card-ground": "var(--k-paper)",
    "--k-item-shadow": "none",
    "--k-item-title-text": "var(--k-text-big)",
    "--k-item-picture-height": "10rem",
  },
};
