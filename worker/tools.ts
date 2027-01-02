import parts from "../site/made/parts.json";
import { SITE } from "../site/routes";
import { searchParts } from "../site/search";
import { coloursOf, pairsOf } from "../src/theme/colours";
import { contrast, isHex } from "../src/theme/colour";
import { brandTheme } from "../src/theme/brand";
import { type LookName, looks } from "../src/theme/looks/index";
import { themeCss } from "../src/theme/make";
import { readTheme } from "../src/theme/read";
import type { Theme } from "../src/theme/types";
import type { Env } from "./types";

type Given = Readonly<Record<string, unknown>>;
export interface ToolAnswer {
  body: unknown;
  /** The assistant can mend it: a wrong name, a colour that is none. */
  isBad?: boolean;
}
const LOOK_NAMES = Object.keys(looks) as LookName[];
const LEVELS = ["parts", "sets", "sections", "screens"];
const READS = { readOnlyHint: true, openWorldHint: false };
const text = (description: string, more: object = {}) => ({ type: "string", description, ...more });

export const TOOLS = [
  {
    name: "search_parts",
    title: "Search parts",
    description:
      "Finds units of Kitaloo by words, or lists all of them. Gives name, level, one paragraph and the weight in kB. Next: get_part with a name.",
    inputSchema: {
      type: "object",
      properties: {
        words: text(
          "What it should do, in English: 'choose a day', 'table', 'sign in'. Leave out for all.",
        ),
        level: text("Only this level", { enum: LEVELS }),
      },
      additionalProperties: false,
    },
    annotations: READS,
  },
  {
    name: "get_part",
    title: "Read one part",
    description:
      "Everything about one unit: import, props with types and usual values, the shapes of what they take, pieces, data-k names, CSS variables and a full example. Read it before you write code with the unit.",
    inputSchema: {
      type: "object",
      properties: {
        name: text(
          "The name as search_parts gives it, for instance data-table; also kit and theme",
        ),
      },
      required: ["name"],
      additionalProperties: false,
    },
    annotations: READS,
  },
  {
    name: "make_theme",
    title: "Make a theme",
    description:
      "Makes a theme. From a brand: give accent, font and voice (calm or loud), and everything else is worked out, the ground too. Or from a main colour and a ground. The engine works out all other colours for light and dark and keeps writing readable (4.5:1 and more). Gives the theme as JSON, as CSS and as a link to look at it.",
    inputSchema: {
      type: "object",
      properties: {
        accent: text("Main colour as #rrggbb"),
        ground: text(
          "What the page lies on, as #rrggbb; usually light and nearly grey. Leave out to have it worked out from accent",
        ),
        voice: text("How the brand holds itself: in the background, or to be remembered", {
          enum: ["calm", "loud"],
        }),
        font: text("Name of the typeface, for instance Lora. The app has to load it"),
        name: text("Name of the look"),
        like: text(
          "Take letters, corners, depth and the drawing of parts from this look; its colours are not used",
          { enum: LOOK_NAMES },
        ),
        corner: { type: "number", description: "Corners in pixels, 0 to 999 (pills)" },
        size: { type: "number", description: "Normal text in pixels, 11 to 26" },
      },
      required: ["accent"],
      additionalProperties: false,
    },
    annotations: READS,
  },
  {
    name: "check_theme",
    title: "Check a theme",
    description:
      "Reads a theme as JSON, leaves out what does not belong there and says how readable it is in light and dark.",
    inputSchema: {
      type: "object",
      properties: { theme: { type: "object", description: "The theme" } },
      required: ["theme"],
      additionalProperties: false,
    },
    annotations: READS,
  },
  {
    name: "get_guide",
    title: "Read the guide",
    description:
      "How to install Kitaloo, and the rules that hold for every part. Read it once at the start.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: READS,
  },
];
const plain = (words: string) =>
  words
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

function search({ words, level }: Given): ToolAnswer {
  if (level !== undefined && !LEVELS.includes(String(level)))
    return { body: `No such level. There are: ${LEVELS.join(", ")}`, isBad: true };
  const list = parts.filter((one) => level === undefined || one.level === level);
  const isAsking = typeof words === "string" && words.trim() !== "";
  const found = (isAsking ? searchParts(list, words) : list).map(
    ({ name, level: at, what, size }) => ({
      name,
      level: at,
      what,
      kB: Math.round((size.js + size.css) * 10) / 10,
    }),
  );
  return found.length
    ? { body: found }
    : {
        body: "Nothing fits these words. Try one plain word, or leave them out for the whole list.",
      };
}
async function read({ name }: Given, env: Env): Promise<ToolAnswer> {
  const wanted = plain(String(name)).replaceAll(" ", "-");
  const squeezed = wanted.replaceAll("-", "");
  const part = parts.find(
    (one) => one.name === wanted || one.name.replaceAll("-", "") === squeezed,
  );
  const ground = ["kit", "theme"].find((one) => one === wanted);
  if (!part && !ground)
    return { body: "No such part. Use search_parts to find its name.", isBad: true };
  const answer = await env.ASSETS.fetch(new Request(`${SITE}/parts/${part?.name ?? ground}.json`));
  if (!answer.ok) return { body: "This part cannot be read right now", isBad: true };
  return { body: await answer.text() };
}
function weakest(theme: Theme, isDark: boolean): number {
  const pairs = pairsOf(coloursOf(theme, isDark)).filter(([, , , least]) => least >= 4.5);
  return Math.round(Math.min(...pairs.map(([, ink, ground]) => contrast(ink, ground))) * 100) / 100;
}
const encode = (words: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(words)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
const report = (theme: Theme): ToolAnswer => ({
  body: {
    theme,
    use: 'import { Kit } from "kitaloo/kit"; <Kit theme={theme}>…</Kit>',
    weakestContrast: { light: weakest(theme, false), dark: weakest(theme, true), needed: 4.5 },
    look: `${SITE}/#look=${encode(JSON.stringify(theme))}`,
    css: themeCss(theme),
  },
});
function make({ accent, ground, voice, font, name, like, corner, size }: Given): ToolAnswer {
  for (const [key, value] of Object.entries({ accent, ground: ground ?? accent }))
    if (typeof value !== "string" || !isHex(value))
      return { body: `${key} has to be a colour like #0b5468`, isBad: true };
  if (like !== undefined && !LOOK_NAMES.includes(like as LookName))
    return { body: `No such look. There are: ${LOOK_NAMES.join(", ")}`, isBad: true };
  if (voice !== undefined && voice !== "calm" && voice !== "loud")
    return { body: "voice is calm or loud", isBad: true };
  if (font !== undefined && (typeof font !== "string" || font.length > 80))
    return { body: "font is the name of a typeface", isBad: true };
  const isBrand = ground === undefined || voice !== undefined || font !== undefined;
  const brand = brandTheme({
    colour: String(accent),
    ...(voice ? { voice } : {}),
    ...(font ? { font } : {}),
  });
  const from: Partial<Theme> = like !== undefined ? looks[like as LookName] : isBrand ? brand : {};
  const theme = readTheme({
    ...from,
    name: typeof name === "string" && name.trim() ? name.trim() : "Mine",
    colour: { accent, ground: ground ?? brand.colour.ground },
    type: { ...from.type, ...(size === undefined ? {} : { size }) },
    shape: { ...from.shape, ...(corner === undefined ? {} : { corner, cornerBox: undefined }) },
  });
  return theme ? report(theme) : { body: "These colours make no theme", isBad: true };
}
export async function callTool(name: string, given: Given, env: Env): Promise<ToolAnswer> {
  if (name === "search_parts") return search(given);
  if (name === "get_part") return read(given, env);
  if (name === "make_theme") return make(given);
  if (name === "check_theme") {
    const theme = readTheme(given.theme);
    return theme
      ? report(theme)
      : {
          body: "This is no theme: it needs at least colour.accent and colour.ground",
          isBad: true,
        };
  }
  const guide = await env.ASSETS.fetch(new Request(`${SITE}/llms.txt`));
  return guide.ok
    ? { body: (await guide.text()).split("\n## Parts")[0] ?? "" }
    : { body: "The guide cannot be read right now", isBad: true };
}
