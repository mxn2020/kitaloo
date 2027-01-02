import { type PartLooks, type Theme, toHex } from "kitaloo/theme";
import { LETTERS } from "../fonts";

const one = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)] as T;
const between = (least: number, most: number) => least + Math.random() * (most - least);

/** A look nobody has chosen, within what looks made by people have in common: one hue leads, one answers. */
export function surprise(): Theme {
  const hue = between(0, 360);
  const answer = hue + one([0, 30, 150, 180, 210, 330]);
  const letters = one(LETTERS);
  const corner = one([0, 0, 3, 6, 10, 999]);
  const border = one([1, 1, 2, 3]);
  const unit = one([3, 4, 4, 5]);
  const button = one(["solid", "solid", "plate", "line"] as const);
  const looks: PartLooks = {
    button,
    field: one(["box", "fill", "line"]),
    tabs: one(["line", "box", "folder"]),
    card: one(["box", "box", "fill", "bare"]),
    table: one(["lines", "grid", "zebra", "cards"]),
    list: one(["lines", "cards", "plain"]),
    badge: one(["tint", "line", "solid"]),
    frame: one(["side", "rail", "top", "page"]),
    head: one(["plain", "plain", "band", "centre"]),
  };
  return {
    name: "Surprise",
    colour: {
      accent: toHex({ l: between(0.42, 0.82), c: between(0.09, 0.2), h: hue }),
      ground: toHex({ l: between(0.9, 0.97), c: between(0.005, 0.05), h: answer }),
    },
    type: {
      body: letters.body,
      ...(letters.head ? { head: letters.head } : {}),
      size: letters.name.includes("Mono") ? 14 : one([15, 16, 17]),
      scale: between(1.16, 1.36),
      headWeight: one([400, 600, 700, 800]),
      headTrack: letters.name.includes("Mono") ? -0.04 : -0.02,
    },
    shape: {
      corner,
      cornerBox: corner === 999 ? 26 : corner * 1.6,
      border,
      lines: border > 1 ? one(["clear", "ink"]) : one(["quiet", "clear", "ink"]),
      icon: one([1.5, 2, 2.5]),
      iconEnds: corner ? "round" : "square",
    },
    space: { unit, control: one([34, 40, 44, 48]) },
    depth: button === "plate" ? "plate" : one(["flat", "soft", "hard"]),
    motion: { speed: one([0.8, 1, 1.5]), curve: one(["calm", "spring"]) },
    looks,
  };
}
