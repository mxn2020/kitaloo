import { build } from "esbuild";
import { join } from "node:path";
import { root } from "./source";
const { metafile } = await build({
  entryPoints: [join(root, "site/main.tsx")],
  bundle: true,
  splitting: true,
  format: "esm",
  minify: true,
  write: false,
  metafile: true,
  outdir: "out",
  jsx: "automatic",
  tsconfig: join(root, "tsconfig.json"),
  loader: { ".woff2": "file", ".woff": "file" },
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "error",
});
const first = new Set<string>();
const take = (file: string) => {
  if (first.has(file)) return;
  first.add(file);
  for (const one of metafile.outputs[file]?.imports ?? [])
    if (one.kind === "import-statement") take(one.path);
};
take(Object.keys(metafile.outputs).find((one) => one.endsWith("main.js")) ?? "");
const sizes = new Map<string, number>();
for (const file of first)
  for (const [name, { bytesInOutput }] of Object.entries(metafile.outputs[file]?.inputs ?? {}))
    sizes.set(name, (sizes.get(name) ?? 0) + bytesInOutput);
const all = [...sizes].sort((a, b) => b[1] - a[1]);
console.log(all.reduce((s, o) => s + o[1], 0));
for (const [name, n] of all.slice(0, 90)) console.log(n, name);
