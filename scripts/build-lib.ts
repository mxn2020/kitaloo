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
import { root, src, units } from "./source";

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
/** Frameworks that render on a server must know which files need the browser; themes and words do not. */
for (const folder of ["entry", "bare", "shared"])
  for (const name of readdirSync(join(out, folder))) {
    if (!name.endsWith(".js")) continue;
    const file = join(out, folder, name);
    const code = readFileSync(file, "utf8");
    const isLive =
      /from "(react|@base-ui)|export \* from|shared\//.test(code) &&
      !/^(theme|looks)\.js$/.test(name);
    if (isLive) writeFileSync(file, `"use client";\n${code}`);
  }
execFileSync(
  join(root, "node_modules/.bin/tsc"),
  ["-p", "tsconfig.lib.json", "--outDir", join(out, "types")],
  { cwd: root, stdio: "inherit" },
);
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
  `${JSON.stringify({ name, version, description, license, homepage, repository, type: "module", sideEffects: ["**/*.css", "entry/**"], exports, dependencies, peerDependencies }, null, 2)}\n`,
);
for (const one of ["LICENSE", "README.md", "CHANGELOG.md"])
  if (existsSync(join(root, one))) cpSync(join(root, one), join(out, one));
if (existsSync(join(root, "public/llms-full.txt")))
  cpSync(join(root, "public/llms-full.txt"), join(out, "llms.txt"));
console.log(
  `library: ${entries.length} entries for ${units.length} units, ${seen.size} CSS files in dist/lib`,
);
