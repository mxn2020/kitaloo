/**
 * Builds the package into dist/lib: one JS file for each entry, shared pieces in files of their own, CSS beside them,
 * types, and the package.json that npm would get. React and Base UI stay outside. Run: npm run build:lib
 */
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { everyFile, fromSrc, root, src, units } from "./source";

const out = join(root, "dist/lib");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const names = (folder: string): string[] =>
  readdirSync(join(src, folder), { withFileTypes: true }).flatMap((one) =>
    one.isDirectory()
      ? names(`${folder}/${one.name}`)
      : one.name.endsWith(".ts")
        ? [`${folder}/${one.name.slice(0, -3)}`]
        : [],
  );
const entries = [...names("entry"), ...names("bare")];

/** The CSS stays an import in the JS, so that a bundler takes only that of the parts in use. */
const seen = new Set<string>();
await build({
  entryPoints: Object.fromEntries(entries.map((one) => [one, join(src, `${one}.ts`)])),
  outdir: out,
  bundle: true,
  splitting: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  jsx: "automatic",
  chunkNames: "shared/[name]-[hash]",
  packages: "external",
  legalComments: "none",
  plugins: [
    {
      name: "css-beside",
      setup(made) {
        made.onResolve({ filter: /\.css$/ }, (args) => {
          const file = join(args.resolveDir, args.path);
          const name = `css/${file.slice(src.length + 1).replaceAll("/", "-")}`;
          if (!seen.has(name)) {
            seen.add(name);
            mkdirSync(join(out, "css"), { recursive: true });
            cpSync(file, join(out, name));
          }
          return { path: `../${name}`, external: true };
        });
      },
    },
  ],
});
// Files two folders down need one more step up to the CSS.
for (const one of entries) {
  const file = join(out, `${one}.js`);
  const up = "../".repeat(one.split("/").length - 1);
  const code = readFileSync(file, "utf8");
  writeFileSync(file, code.replaceAll('"../css/', `"${up}css/`));
}
/**
 * Frameworks that render on a server must know which files need the browser. That is every file that brings React or
 * Base UI along, itself or through another one. Themes and words do not: a server may call their functions.
 */
const live = new Map<string, boolean>();
function isLive(file: string): boolean {
  const known = live.get(file);
  if (known !== undefined) return known;
  live.set(file, false);
  const code = readFileSync(file, "utf8");
  const near = [...code.matchAll(/(?:from|import) ?"(\.[^"]+\.js)"/g)];
  const is =
    /from ?"(?:react|@base-ui)/.test(code) ||
    near.some((one) => isLive(join(file, "..", one[1] ?? "")));
  live.set(file, is);
  return is;
}
const made = ["entry", "bare", "shared"].flatMap((folder) =>
  readdirSync(join(out, folder))
    .filter((one) => one.endsWith(".js"))
    .map((one) => join(out, folder, one)),
);
for (const file of made.filter(isLive))
  writeFileSync(file, `"use client";\n${readFileSync(file, "utf8")}`);
execFileSync(
  join(root, "node_modules/.bin/tsc"),
  ["-p", "tsconfig.lib.json", "--outDir", join(out, "types")],
  { cwd: root, stdio: "inherit" },
);
/** The source beside it, and the command that copies single parts of it into an app. */
await build({
  entryPoints: [join(root, "cli/kitaloo.ts")],
  outfile: join(out, "kitaloo.mjs"),
  format: "esm",
  platform: "node",
  target: "node22",
});
const docs = JSON.parse(readFileSync(join(root, "public/parts.json"), "utf8")) as {
  name: string;
  what: string;
}[];
const copied = new Set<string>();
const map = Object.fromEntries(
  ["kit", "theme", "looks", ...units.map((one) => one.name)].map((name) => {
    const files = [...everyFile(join(src, `entry/${name}.ts`))].map(fromSrc);
    for (const one of files) copied.add(one);
    const unit = units.find((one) => one.name === name);
    const what = docs.find((one) => one.name === name)?.what ?? "The ground everything stands on.";
    return [name, { level: unit?.level ?? "core", what: what.split(/(?<=\.)\s/)[0], files }];
  }),
);
for (const one of copied) cpSync(join(src, one), join(out, "source", one));
writeFileSync(join(out, "source/units.json"), JSON.stringify(map));
const own = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as Record<string, unknown>;
const exports: Record<string, unknown> = { "./package.json": "./package.json" };
for (const one of entries) {
  const [kind, ...rest] = one.split("/");
  const name = `${kind === "bare" ? "./bare/" : "./"}${rest.join("/")}`;
  exports[name] = { types: `./types/${one}.d.ts`, default: `./${one}.js` };
}
const {
  name,
  version,
  description,
  license,
  homepage,
  repository,
  dependencies,
  peerDependencies,
} = own;
writeFileSync(
  join(out, "package.json"),
  `${JSON.stringify({ name, version, description, license, homepage, repository, type: "module", bin: { kitaloo: "./kitaloo.mjs" }, sideEffects: ["**/*.css", "entry/**"], exports, dependencies, peerDependencies }, null, 2)}\n`,
);
for (const one of ["LICENSE", "README.md", "CHANGELOG.md"])
  if (existsSync(join(root, one))) cpSync(join(root, one), join(out, one));
if (existsSync(join(root, "public/llms-full.txt")))
  cpSync(join(root, "public/llms-full.txt"), join(out, "llms.txt"));
console.log(
  `library: ${entries.length} entries for ${units.length} units, ${seen.size} CSS files in dist/lib`,
);
