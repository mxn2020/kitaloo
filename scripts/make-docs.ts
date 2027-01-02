/**
 * Writes public/parts/*.json, public/parts.json, public/llms.txt and public/llms-full.txt from the source: comments,
 * types, CSS and the examples. Nothing in there is written by hand, so nothing can be out of date.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { looks } from "../src/theme/looks/index";
import { makeVars } from "../src/theme/make";
import { type FunctionDoc, type PartDoc, read } from "./read-types";
import { sizeOf } from "./sizes";
import { cssOf, needed, pascal, root, src, type Unit, units } from "./source";

interface Variable {
  name: string;
  /** What counts when it is not set. */
  fallback: string;
}
export interface UnitDoc {
  name: string;
  title: string;
  level: string;
  what: string;
  import: string;
  parts: PartDoc[];
  functions: FunctionDoc[];
  types: string[];
  /** Names for the `pieces` prop. */
  pieces: string[];
  /** `data-k` names in the page, for CSS of your own. */
  names: string[];
  /** State attributes its CSS reacts to. */
  states: string[];
  variables: Variable[];
  /** Other units inside it. */
  uses: string[];
  /** Kilobytes with gzip when loaded alone, without React. */
  size: { js: number; css: number };
  example: string;
}
const themeNames = new Set(Object.keys(makeVars({ ...looks.sprue, vars: {} })));
const unique = (list: readonly string[]) => [...new Set(list)].sort();
const kb = (bytes: number) => Math.round(bytes / 102.4) / 10;

/** Finds `var(--k-x, fallback)`, with brackets inside the fallback. */
function variablesIn(css: string): Variable[] {
  const found = new Map<string, string>();
  for (const hit of css.matchAll(/var\(\s*(--k-[\w-]+)\s*,/g)) {
    const name = hit[1] ?? "";
    let depth = 1;
    let at = hit.index + hit[0].length;
    const from = at;
    for (; at < css.length && depth > 0; at++) {
      if (css[at] === "(") depth++;
      if (css[at] === ")") depth--;
    }
    if (!themeNames.has(name) && !found.has(name))
      found.set(
        name,
        css
          .slice(from, at - 1)
          .replace(/\s+/g, " ")
          .trim(),
      );
  }
  return [...found].map(([name, fallback]) => ({ name, fallback }));
}
async function describe(unit: Unit): Promise<UnitDoc> {
  const { parts, functions, types } = read(unit);
  const title = pascal(unit.name);
  const main = parts.find((one) => one.name === title) ?? parts[0];
  parts.sort((a, b) => Number(b === main) - Number(a === main));
  const code = unit.files.map((file) => readFileSync(file, "utf8")).join("\n");
  const css = cssOf(unit.files)
    .filter((file) => dirname(file) === unit.folder)
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  const size = await sizeOf(unit.name);
  const inside = needed(unit.files).map((file) => dirname(file));
  return {
    name: unit.name,
    title,
    level: unit.level,
    what: main?.what ?? functions.find((one) => one.short.length)?.what ?? "",
    import: `import { ${main?.name ?? functions[0]?.name ?? title} } from "kitaloo/${unit.name}";`,
    parts,
    functions,
    types,
    pieces: unique([...code.matchAll(/pieces\??\.(\w+)/g)].map((one) => one[1] ?? "")),
    names: unique([
      ...[...code.matchAll(/(?:\bk=|data-k=|\bk: )"([\w-]+)"/g)].map((one) => one[1] ?? ""),
      ...[...code.matchAll(/\bbit\("([\w-]+)"/g)].map((one) => one[1] ?? ""),
    ]),
    states: unique(
      [...css.matchAll(/\[((?:data|aria)-[\w-]+)(?:=[^\]]*)?\]/g)].map((one) => one[1] ?? ""),
    ).filter((one) => one !== "data-k"),
    variables: variablesIn(css),
    uses: units.filter((one) => one !== unit && inside.includes(one.folder)).map((one) => one.name),
    size: { js: kb(size.js), css: kb(size.css) },
    example: readFileSync(join(unit.folder, `${title}.example.tsx`), "utf8"),
  };
}
const docs: UnitDoc[] = [];
for (const unit of units) docs.push(await describe(unit));

const out = join(root, "public");
rmSync(join(out, "parts"), { recursive: true, force: true });
mkdirSync(join(out, "parts"), { recursive: true });
const write = (name: string, text: string) => {
  if (/\/(Users|Volumes|home)\//.test(text) || text.includes(root))
    throw new Error(`${name} names a folder of this computer`);
  writeFileSync(join(out, name), text);
};
const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;
for (const one of docs) write(`parts/${one.name}.json`, json(one));
const index = docs.map(({ name, title, level, what, size, example }) => ({
  name,
  title,
  level,
  what,
  size,
  lines: example.split("\n").length,
}));
write("parts.json", json(index));
// The website shows this list before anything is fetched.
mkdirSync(join(root, "site/made"), { recursive: true });
writeFileSync(join(root, "site/made/parts.json"), json(index));
// And this one comes with the first script of every page, so it is as short as it can be.
writeFileSync(
  join(root, "site/made/names.json"),
  JSON.stringify(index.map(({ name, level, size }) => [name, level, size.js, size.css])),
);

const LEVEL = { parts: "Parts", sets: "Sets", sections: "Sections", screens: "Screens" } as const;
const first = (text: string) => /^.*?[.:](?=\s|$)/.exec(text)?.[0].replace(/:$/, ".") ?? text;
const intro = readFileSync(join(src, "theme/types.ts"), "utf8");
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
  version: string;
};
const head = `# Kitaloo

> React 19 parts, sets and whole screens with one theme engine. Plain CSS, no Tailwind, accessible behaviour from Base UI. MIT.

Install: \`npm install https://github.com/mxn2020/kitaloo/releases/download/v${version}/kitaloo-${version}.tgz\`

Rules that hold for everything:
- Import each unit by itself: \`import { Button } from "kitaloo/button"\`. CSS comes along. \`kitaloo/bare/button\` is the same behaviour without any CSS.
- Values are plain: \`value\`, \`onChange(value)\`, never an event. \`start\` instead of \`value\` lets the part hold its value itself.
- Booleans begin with is, has or can: \`isBusy\`, \`isDisabled\`, \`canChange\`.
- A first look: \`brandTheme({ colour: "#0b5468", font: "Archivo", voice: "calm" })\` from "kitaloo/theme" works out a whole theme for light and dark; voice is calm or loud. Give it to \`<Kit theme>\` and load the typeface yourself. Leave out CSS that a project template brings: rules outside a layer beat the kit.
- Look: 1. \`<Kit theme={theme}>\`, 2. CSS variables of one part (\`--k-button-corner\`), 3. \`pieces={{ label: "my-class" }}\` or \`{ label: { render: <Mine /> } }\`, 4. \`kitaloo/bare/…\`. CSS of the kit lies in @layer kitaloo, so any rule of yours outside a layer wins.
- Words: \`<Kit words={de} language="de">\` with \`import { de } from "kitaloo/words/de"\`; also nl, fr, es, it, pt and ar (with direction="rtl"); English is built in.
- \`toast()\` needs one \`<Toaster />\` in the app; \`await confirm({ title, lead, doLabel, isDanger })\` and \`await ask({ title, label, doLabel })\` from "kitaloo/question" need one \`<Questions />\`. Never use the browser's confirm, prompt or alert. Put a \`<PageCatcher>\` around every page.
- To own the source of a part: \`npx kitaloo add button\` copies it into src/kit, once the package is installed.
- MCP server with search, details and themes: https://kitaloo.avs-media.com/mcp (HTTP, no account)
- One JSON for each unit with props, pieces, variables and a full example: /parts/<name>.json. All of them: /parts.json
`;
write(
  "llms.txt",
  `${head}\n${Object.entries(LEVEL)
    .map(
      ([level, title]) =>
        `## ${title}\n\n${docs
          .filter((one) => one.level === level)
          .map((one) => `- [${one.title}](/parts/${one.name}.json): ${first(one.what)}`)
          .join("\n")}`,
    )
    .join(
      "\n\n",
    )}\n\n## More\n\n- [Everything in one file](/llms-full.txt): props and examples of all units\n`,
);
const line = (one: PartDoc["props"][number]) =>
  `- ${one.name}${one.isRequired ? "" : "?"}: ${one.type}${one.default ? ` = ${one.default}` : ""}${one.what ? ` (${one.what})` : ""}`;
write(
  "llms-full.txt",
  `${head}\n## Theme\n\n\`\`\`ts\n${intro.trim()}\n\`\`\`\n\n${docs
    .map(
      (one) =>
        `## ${one.title} (kitaloo/${one.name})\n\n${one.parts
          .map(
            (part) =>
              `### <${part.name}>\n${part.what}\n${part.props.map(line).join("\n")}${part.alsoTakes ? `\n- and all attributes of <${part.alsoTakes}>` : ""}`,
          )
          .join(
            "\n\n",
          )}\n\nVariables: ${one.variables.map((v) => v.name).join(", ") || "only those of the theme"}\n\n\`\`\`tsx\n${one.example}\`\`\``,
    )
    .join("\n\n")}\n`,
);
/** An entry without a sentence, a prop without a type or a missing example would be a hole nobody sees. */
const holes = docs.flatMap((one) => [
  ...(one.what ? [] : [`${one.name}: no sentence about it`]),
  ...one.parts.flatMap((part) => (part.what ? [] : [`${one.name}: <${part.name}> has no comment`])),
  ...([...one.parts, ...one.functions].every((part) => !part.short.length)
    ? [`${one.name}: no @example`]
    : []),
]);
for (const one of holes) console.error(one);
console.log(
  `docs: ${docs.length} units, ${docs.reduce((sum, one) => sum + one.parts.length, 0)} components, ${holes.length} holes`,
);
if (holes.length) process.exitCode = 1;
