import type { Theme } from "../types";

/** A snack bar at noon: wide heavy letters, thick keys that go down, lime, and a checkered strip along the counter. */
export const counter: Theme = {
  name: "Counter",
  colour: {
    accent: "#c8f03c",
    ground: { light: "#eceee6", dark: "#14170f" },
    paper: { light: "#ffffff", dark: "#22271c" },
    ink: { light: "#11140f", dark: "#f1f4ec" },
    bad: { light: "#d8331c", dark: "#ff8370" },
  },
  type: {
    body: '"Archivo Variable", Archivo, "Arial Nova", Arial, sans-serif',
    headWeight: 900,
    headWidth: 125,
    headTrack: -0.045,
    scale: 1.34,
    strong: 700,
  },
  shape: { corner: 4, cornerBox: 4, border: 2, lines: "ink", icon: 2.5, iconEnds: "square" },
  space: { unit: 4, control: 46 },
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
  vars: {
    // The tiles of the counter, along the lower edge of the band.
    "--k-page-head-print":
      "conic-gradient(var(--k-on-accent) 25%, #0000 0 50%, var(--k-on-accent) 0 75%, #0000 0) 0 100% / 20px 20px repeat-x",
    "--k-page-head-pad": "44px 24px 52px",
    "--k-place-on-ground": "var(--k-ink)",
    "--k-place-on-ink": "var(--k-paper)",
    // By night the keys are cast in pale metal, not in white.
    "--k-edge": "light-dark(#11140f, #a9b596)",
    "--k-line": "light-dark(#11140f, #a9b596)",
    "--k-tabs-ground": "var(--k-paper)",
    "--k-tabs-rim": "var(--k-edge)",
  },
};
