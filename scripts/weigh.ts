/**
 * What an app pays that takes one, five or twenty units out of the finished package, packed with gzip and without React.
 * The numbers stand in the README and in the guide (scripts/weights.json); here they are measured again, and a number
 * that is no longer right stops the check. Run after: npm run build:lib. New numbers: npm run weigh -- --keep
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";
import { root, units } from "./source";

interface Weight {
  units: number;
  js: number;
  css: number;
}
const FIVE = ["button", "text-field", "select", "dialog", "toast"];
const TWENTY = [
  ...FIVE,
  ..."app-frame badge banner card checkbox empty-state filter-bar form item-list menu page-head sheet skeleton switch tabs".split(
    " ",
  ),
];
const lib = join(root, "dist/lib");
const file = join(root, "scripts/weights.json");
const kb = (bytes: number) => Math.round(bytes / 102.4) / 10;

/** An app that shows all of `names` inside one Kit, as its bundler would pack it. */
async function weigh(names: readonly string[]): Promise<Weight> {
  const lines = ["kit", ...names].map(
    (name, i) => `import * as u${i} from "kitaloo/${name}"; globalThis.app${i} = u${i};`,
  );
  const { outputFiles } = await build({
    stdin: { contents: lines.join("\n"), resolveDir: root, loader: "ts" },
    bundle: true,
    minify: true,
    write: false,
    outdir: "out",
    format: "esm",
    target: "es2022",
    external: ["react", "react-dom", "react/jsx-runtime"],
    define: { "process.env.NODE_ENV": '"production"' },
    logLevel: "error",
    plugins: [
      {
        name: "the package",
        setup: (made) =>
          made.onResolve({ filter: /^kitaloo\// }, ({ path, kind }) =>
            made.resolve(`./entry/${path.slice("kitaloo/".length)}.js`, { kind, resolveDir: lib }),
          ),
      },
    ],
  });
  const sum = (end: string) =>
    outputFiles
      .filter((one) => one.path.endsWith(end))
      .reduce((all, one) => all + gzipSync(one.contents).length, 0);
  return { units: names.length, js: kb(sum(".js")), css: kb(sum(".css")) };
}
const now = [
  await weigh(["button"]),
  await weigh(FIVE),
  await weigh(TWENTY),
  await weigh(units.map((one) => one.name)),
];
for (const one of now)
  console.log(`${String(one.units).padStart(3)} units: script ${one.js} kB, style ${one.css} kB`);
const readme = join(root, "README.md");
const BETWEEN = /(<!-- weights -->\n)[\s\S]*?(<!-- \/weights -->)/;
const text = readFileSync(readme, "utf8");
/** The README with these numbers in its table. */
const withTable = (all: readonly Weight[]) => {
  const rows = all.map(
    (one) =>
      `| ${String(one.units).padEnd(5)} | ${one.js.toFixed(1).padEnd(6)} | ${one.css.toFixed(1).padEnd(5)} |`,
  );
  return text.replace(
    BETWEEN,
    `$1\n| units | script | style |\n| ----- | ------ | ----- |\n${rows.join("\n")}\n\n$2`,
  );
};
if (process.argv.includes("--keep")) {
  writeFileSync(file, `${JSON.stringify(now, null, 2)}\n`);
  writeFileSync(readme, withTable(now));
} else {
  const said = JSON.parse(readFileSync(file, "utf8")) as Weight[];
  const isFar = (a = 0, b = 0) => Math.abs(a - b) > Math.max(0.5, b * 0.03);
  const isWrong = now.some(
    (one, i) =>
      one.units !== said[i]?.units || isFar(said[i]?.js, one.js) || isFar(said[i]?.css, one.css),
  );
  if (isWrong || withTable(said) !== text) {
    console.error(
      `The numbers are out of date: npm run weigh -- --keep\nscripts/weights.json should be ${JSON.stringify(now)}`,
    );
    process.exitCode = 1;
  }
}
