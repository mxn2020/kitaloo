import { type Colours, coloursOf } from "./colours";
import type { Theme, Vars } from "./types";

const SYSTEM = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const CURVES = {
  calm: "cubic-bezier(0.2, 0.7, 0.2, 1)",
  spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  straight: "linear",
} as const;

const dashed = (name: string) => name.replace(/[A-Z]/g, (one) => `-${one.toLowerCase()}`);
const px = (value: number) => `${Math.round(value * 100) / 100}px`;
const rem = (value: number) => `${Math.round((value / 16) * 10000) / 10000}rem`;

function colourVars(light: Colours, dark: Colours): Vars {
  const out: Vars = {};
  for (const key of Object.keys(light) as (keyof Colours)[])
    out[`--k-${dashed(key)}`] =
      light[key] === dark[key] ? light[key] : `light-dark(${light[key]}, ${dark[key]})`;
  return out;
}

type Type = NonNullable<Theme["type"]>;
/** About how wide an "n" is. Letters that are wide and heavy at once grow faster than either number says. */
function letterOf(type: Type): number {
  const { headWidth = 100, headWeight = 700, headTrack = -0.015 } = type;
  // In typewriter letters an "i" is as wide as an "m".
  const plain = /mono|courier|code/i.test((type.head ?? type.body ?? "").split(",")[0] ?? "")
    ? 0.77
    : 0.6;
  const stretch = (headWidth / 100) ** (headWidth > 100 ? 1.5 : 1);
  const wide = plain * stretch * (1 + Math.max(0, headWeight - 400) / 2500);
  return Math.round((wide + headTrack) * 1000) / 1000;
}
function typeVars({ type = {} }: Theme): Vars {
  const size = type.size ?? 16;
  const scale = type.scale ?? 1.2;
  const body = type.body ?? SYSTEM;
  /** Headings shrink with the room they are in, not with the screen. */
  const fluid = (step: number) => {
    const most = size * scale ** step;
    const least = Math.max(size * 1.05, size * scale ** (step * 0.68));
    return most - least < 2
      ? rem(most)
      : `clamp(${rem(least)}, ${rem(least * 0.7)} + ${Math.round(((most - least * 0.7) / 9) * 100) / 100}cqi, ${rem(most)})`;
  };
  return {
    "--k-font": body,
    "--k-font-head": type.head ?? body,
    "--k-font-mono": type.mono ?? MONO,
    "--k-text": rem(size),
    "--k-text-small": rem(Math.max(13, size * 0.9)),
    "--k-text-tiny": rem(Math.max(12, size * 0.8)),
    "--k-text-big": rem(size * 1.15),
    "--k-h1": fluid(5),
    "--k-h2": fluid(3.2),
    "--k-h3": rem(size * scale ** 1.5),
    "--k-h4": rem(size * scale ** 0.6),
    "--k-weight": String(type.weight ?? 400),
    "--k-weight-strong": String(type.strong ?? 600),
    "--k-head-weight": String(type.headWeight ?? 700),
    "--k-head-track": `${type.headTrack ?? -0.015}em`,
    "--k-head-width": `${type.headWidth ?? 100}%`,
    // How wide a letter of a heading is, about; core/fit.ts reckons with it.
    "--k-head-letter": String(letterOf(type)),
    "--k-line-height": String(type.line ?? 1.5),
    "--k-label-case": type.labels === "caps" ? "uppercase" : "none",
    "--k-label-track": type.labels === "caps" ? "0.06em" : "normal",
    "--k-label-style": type.labels === "italic" ? "italic" : "normal",
  };
}

function shapeVars({ shape = {}, space = {}, texture = "none" }: Theme): Vars {
  const corner = shape.corner ?? 6;
  const box = shape.cornerBox ?? Math.min(24, corner * 1.5);
  const unit = space.unit ?? 4;
  const control = space.control ?? 40;
  const drawn = "var(--k-fill) 1px, transparent 0";
  const around = `0 0 / ${px(unit * 8)} ${px(unit * 8)}`;
  const textures = {
    none: "none",
    grid: `linear-gradient(${drawn}) ${around}, linear-gradient(90deg, ${drawn}) ${around}`,
    dots: `radial-gradient(circle, var(--k-fill-more) 2px, transparent 2.5px) ${around}`,
    lines: `linear-gradient(${drawn}) ${around}`,
  };
  return {
    "--k-texture": textures[texture],
    "--k-corner": px(corner),
    "--k-corner-small": px(Math.min(corner, Math.max(corner * 0.6, corner > 0 ? 2 : 0))),
    "--k-corner-box": px(box),
    "--k-border": px(shape.border ?? 1),
    "--k-border-style": shape.borderStyle ?? "solid",
    "--k-icon-stroke": String(shape.icon ?? 1.75),
    "--k-icon-ends": shape.iconEnds ?? "round",
    "--k-icon-joins": shape.iconEnds === "square" ? "miter" : "round",
    "--k-unit": px(unit),
    "--k-gap-xs": px(unit),
    "--k-gap-s": px(unit * 2),
    "--k-gap": px(unit * 3),
    "--k-gap-l": px(unit * 5),
    "--k-gap-xl": px(unit * 9),
    "--k-control": rem(control),
    "--k-control-small": rem(Math.max(24, control * 0.78)),
    "--k-control-big": rem(control * 1.22),
    "--k-control-pad": px(Math.max(unit * 2.5, control * 0.32)),
  };
}

function depthVars({ depth = "soft", shape = {} }: Theme): Vars {
  const shade = "var(--k-shade)";
  const soft = (part: number) => `color-mix(in srgb, ${shade} ${part}%, transparent)`;
  const width = Math.max(1, shape.border ?? 1);
  // In the dark no shadow is seen; there the upper edge catches the light.
  const lit = "inset 0 1px 0 light-dark(#fff0, #ffffff12)";
  const all = {
    flat: ["none", "none", `0 0 0 ${px(width)} var(--k-line)`, "0px"],
    soft: [
      `0 1px 2px ${soft(14)}`,
      `${lit}, 0 1px 1px ${soft(10)}, 0 3px 6px -2px ${soft(14)}, 0 14px 28px -14px ${soft(36)}`,
      `${lit}, 0 2px 4px ${soft(10)}, 0 10px 20px -8px ${soft(22)}, 0 32px 64px -20px ${soft(44)}`,
      "0px",
    ],
    hard: ["2px 2px 0 var(--k-edge)", "4px 4px 0 var(--k-edge)", "7px 7px 0 var(--k-edge)", "2px"],
    plate: [
      "0 3px 0 var(--k-edge)",
      "0 5px 0 var(--k-line)",
      `0 7px 0 var(--k-line), 0 24px 40px -12px ${soft(40)}`,
      "3px",
    ],
  } as const;
  const [control, card, high, press] = all[depth];
  return {
    "--k-shadow-control": control,
    "--k-shadow-card": card,
    "--k-shadow-high": high,
    "--k-press": press,
    // How far a sheet sticks out below; the next one keeps away as far.
    "--k-lift": depth === "plate" ? "5px" : depth === "hard" ? "4px" : "0px",
  };
}

function motionVars({ motion = {} }: Theme): Vars {
  const speed = motion.speed ?? 1;
  const time = (ms: number) => (speed <= 0 ? "0ms" : `${Math.round(ms / speed)}ms`);
  return {
    "--k-fast": time(120),
    "--k-slow": time(260),
    "--k-curve": CURVES[motion.curve ?? "calm"],
  };
}

/** Works out every CSS variable of a theme, for light and dark at once. */
export function makeVars(theme: Theme): Vars {
  return {
    ...colourVars(coloursOf(theme, false), coloursOf(theme, true)),
    ...typeVars(theme),
    ...shapeVars(theme),
    ...depthVars(theme),
    ...motionVars(theme),
    ...theme.vars,
  };
}

/** The theme as a CSS file, for pages without React or for `<head>`, so that nothing flashes. */
export function themeCss(theme: Theme, selector = ":root"): string {
  const lines = Object.entries(makeVars(theme)).map(([name, value]) => `  ${name}: ${value};`);
  return `${selector} {\n  color-scheme: light dark;\n${lines.join("\n")}\n}\n`;
}
