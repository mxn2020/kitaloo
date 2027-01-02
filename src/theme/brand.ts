import { isHex, type Lch, toHex, toLch } from "./colour";
import type { Theme } from "./types";

/** What somebody brings who has no designer at hand. */
export interface Brand {
  name?: string;
  /** The colour people know the brand by. Any colour. */
  colour: string;
  /** A second one, if there is one. The page then lies on a light shade of it. */
  second?: string;
  /** Name of the typeface, or a whole font stack. The app loads it. */
  font?: string;
  /** Another typeface for headings. */
  headFont?: string;
  /** calm: stays in the background · loud: wants to be remembered. Default calm. */
  voice?: "calm" | "loud";
}
type Kind = "sans" | "serif" | "slab" | "round" | "mono";
type Voice = "calm" | "loud";
type Body = Omit<Theme, "name" | "colour"> & {
  /** How light and how colourful the ground is. */
  ground: { l: number; c: number };
};

const SERIF =
  /garamond|times|georgia|playfair|fraunces|newsreader|literata|lora|merriweather|baskerville|caslon|bodoni|didot|cormorant|crimson|spectral|tiempos|source serif|\bserif\b/;
/** What kind of letters these are, by their name. A typeface asks for its own corners, lines and distances. */
function kindOf(font: string): Kind {
  const name = font.toLowerCase().replaceAll("sans-serif", "");
  if (/mono|code|courier|consol/.test(name)) return "mono";
  if (/slab|rockwell|arvo|bitter|clarendon|egyptienne/.test(name)) return "slab";
  if (/round|nunito|quicksand|baloo|fredoka|gabarito|comfortaa|varela|dosis|lexend/.test(name))
    return "round";
  return SERIF.test(name) ? "serif" : "sans";
}
const END: Readonly<Record<Kind, string>> = {
  sans: "system-ui, sans-serif",
  serif: "Georgia, serif",
  slab: "Rockwell, Georgia, serif",
  round: "system-ui, sans-serif",
  mono: "ui-monospace, monospace",
};
/** "Lora" becomes a whole stack; what is one already stays as it is. Nothing in a name may end the CSS around it. */
const stackOf = (given: string): string => {
  const font = given.replace(/[;{}<>\\]/g, "").trim();
  if (font.includes(",")) return font;
  const name = font.replace(/["']/g, "");
  return `"${name} Variable", "${name}", ${END[kindOf(name)]}`;
};

/** Ten ways to hold oneself: five kinds of letters, each of them calm and loud. */
const BODIES: Readonly<Record<Kind, Readonly<Record<Voice, Body>>>> = {
  sans: {
    calm: {
      ground: { l: 0.972, c: 0.01 },
      type: { scale: 1.25, headWeight: 620, headTrack: -0.025 },
      shape: { corner: 8, lines: "quiet", icon: 1.75 },
      depth: "soft",
      looks: { field: "box", tabs: "line", card: "box", table: "lines", list: "lines" },
    },
    loud: {
      ground: { l: 0.93, c: 0.035 },
      type: { scale: 1.42, headWeight: 900, headTrack: -0.045, strong: 700 },
      shape: { corner: 3, cornerBox: 3, border: 2, lines: "ink", icon: 2.5, iconEnds: "square" },
      space: { control: 46 },
      depth: "hard",
      motion: { speed: 1.5, curve: "straight" },
      looks: { tabs: "box", table: "cards", list: "cards", badge: "solid", head: "band" },
    },
  },
  serif: {
    calm: {
      ground: { l: 0.965, c: 0.018 },
      type: { size: 17, scale: 1.34, headWeight: 420, headTrack: -0.025, labels: "italic" },
      shape: { corner: 2, cornerBox: 2, lines: "quiet", icon: 1.25 },
      space: { unit: 5, control: 42 },
      depth: "flat",
      motion: { speed: 0.7 },
      looks: { field: "line", tabs: "line", card: "bare", list: "lines", badge: "line" },
    },
    loud: {
      ground: { l: 0.9, c: 0.07 },
      type: { size: 17, scale: 1.52, headWeight: 500, headTrack: -0.045 },
      shape: { corner: 999, cornerBox: 0, border: 1.5, lines: "ink", icon: 1.5 },
      space: { unit: 5, control: 46 },
      depth: "flat",
      looks: {
        field: "line",
        tabs: "line",
        card: "box",
        table: "lines",
        list: "lines",
        badge: "line",
      },
    },
  },
  slab: {
    calm: {
      ground: { l: 0.955, c: 0.022 },
      type: { size: 17, scale: 1.28, headWeight: 600, line: 1.45 },
      shape: { corner: 3, cornerBox: 3, border: 1.5, lines: "clear", icon: 2 },
      space: { control: 44 },
      depth: "flat",
      looks: { button: "line", tabs: "folder", table: "lines", list: "lines", badge: "line" },
    },
    loud: {
      ground: { l: 0.88, c: 0.085 },
      type: { size: 17, scale: 1.45, headWeight: 700, headTrack: -0.03, strong: 700 },
      shape: { corner: 6, cornerBox: 6, border: 2, lines: "ink", icon: 2.25 },
      space: { control: 48 },
      depth: "plate",
      looks: { button: "plate", tabs: "folder", table: "cards", list: "cards", badge: "solid" },
    },
  },
  round: {
    calm: {
      ground: { l: 0.965, c: 0.022 },
      type: { size: 17, scale: 1.24, headWeight: 650, headTrack: -0.015 },
      shape: { corner: 14, cornerBox: 22, lines: "quiet", icon: 2 },
      space: { unit: 5, control: 46 },
      depth: "soft",
      looks: { field: "fill", tabs: "box", card: "box", table: "lines", list: "cards" },
    },
    loud: {
      ground: { l: 0.89, c: 0.09 },
      type: { size: 18, scale: 1.42, weight: 450, headWeight: 800, headTrack: -0.025 },
      shape: { corner: 999, cornerBox: 30, border: 2, lines: "quiet", icon: 2.5 },
      space: { unit: 5, control: 52 },
      texture: "dots",
      depth: "flat",
      motion: { speed: 0.9, curve: "spring" },
      looks: {
        tabs: "box",
        card: "box",
        table: "cards",
        list: "cards",
        badge: "solid",
        head: "centre",
      },
    },
  },
  mono: {
    calm: {
      ground: { l: 0.97, c: 0.008 },
      type: { size: 14, scale: 1.25, headWeight: 500, headTrack: -0.045, line: 1.55 },
      shape: { corner: 2, cornerBox: 2, lines: "clear", icon: 1.5, iconEnds: "square" },
      space: { unit: 3, control: 34 },
      depth: "flat",
      motion: { speed: 2, curve: "straight" },
      looks: { button: "line", tabs: "line", table: "lines", list: "lines", badge: "line" },
    },
    loud: {
      // A screen in a dark room, by day too.
      ground: { l: 0.2, c: 0.035 },
      type: { size: 14, scale: 1.46, headWeight: 700, headTrack: -0.06, labels: "caps" },
      shape: { corner: 0, border: 1, lines: "ink", icon: 1.5, iconEnds: "square" },
      space: { unit: 3, control: 36 },
      texture: "grid",
      depth: "flat",
      motion: { speed: 2, curve: "straight" },
      looks: { button: "line", tabs: "folder", table: "grid", list: "lines", badge: "line" },
    },
  },
};
/** Where the places stand: a strong colour carries a rail of its own, bookish letters want a title page. */
function frameOf(kind: Kind, voice: Voice, { l }: Lch): NonNullable<Theme["looks"]>["frame"] {
  if (kind === "serif" || (kind === "round" && voice === "loud")) return "page";
  if (voice === "loud" || kind === "round") return kind === "mono" ? "side" : "top";
  return kind === "sans" && l < 0.45 ? "rail" : "side";
}
/**
 * A whole look from what somebody has anyway: a colour, a typeface, and whether the brand is calm or loud. The same
 * brand always gives the same look. It is a plain theme: change what you like about it afterwards.
 *
 * @example
 * const mine = brandTheme({ name: "Volt", colour: "#ff4b1f", font: "Archivo", voice: "loud" });
 */
export function brandTheme(brand: Brand): Theme {
  const { name = "Mine", colour, second, font, headFont, voice = "calm" } = brand;
  for (const one of [colour, second ?? colour])
    if (!isHex(one)) throw new Error(`brandTheme: "${one}" is no colour like #0b5468`);
  const kind = kindOf(headFont ?? font ?? "");
  const { ground, ...body } = BODIES[kind][voice];
  const own = toLch(colour);
  const from = second ? toLch(second) : own;
  const isGrey = from.c < 0.02;
  const isNight = ground.l < 0.5;
  const c = isGrey ? Math.min(from.c, 0.004) : ground.c * (second ? 1.3 : 1);
  const light = toHex({ l: ground.l, c, h: from.h });
  const dark = toHex({
    l: isNight ? 0.16 : 0.2,
    c: isGrey ? 0.004 : Math.min(0.06, 0.02 + ground.c * 0.5),
    h: from.h,
  });
  // A strong dark colour fills the bar itself; a light one is kept for what one is to press.
  const isBar = voice === "calm" && frameOf(kind, voice, own) === "rail";
  const night = toHex({ l: 0.29, c: Math.min(own.c, 0.07), h: own.h });
  return {
    name,
    colour: { accent: colour, ground: { light, dark } },
    ...body,
    type: {
      ...body.type,
      ...(font ? { body: stackOf(font) } : {}),
      ...(headFont ? { head: stackOf(headFont) } : {}),
    },
    looks: { frame: frameOf(kind, voice, own), ...body.looks },
    vars: {
      ...(isBar
        ? {
            "--k-app-frame-side-ground": `light-dark(${colour}, ${night})`,
            "--k-app-frame-side-ink": "#ffffff",
          }
        : {}),
      ...(voice === "loud" && !isNight
        ? { "--k-place-on-ground": "var(--k-ink)", "--k-place-on-ink": "var(--k-paper)" }
        : {}),
    },
  };
}
