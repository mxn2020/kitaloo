/** What one unit weighs when it is the only thing a page loads, packed with gzip; React itself is not counted. */
import { gzipSync } from "node:zlib";
import { build } from "esbuild";
import { join } from "node:path";
import { src } from "./source";

export interface Size {
  js: number;
  css: number;
}
export async function sizeOf(name: string): Promise<Size> {
  const { outputFiles } = await build({
    entryPoints: [join(src, "entry", `${name}.ts`)],
    bundle: true,
    minify: true,
    write: false,
    outdir: "out",
    format: "esm",
    target: "es2022",
    jsx: "automatic",
    external: ["react", "react-dom", "react/jsx-runtime"],
    define: { "process.env.NODE_ENV": '"production"' },
    logLevel: "error",
  });
  const weigh = (end: string) =>
    outputFiles
      .filter((one) => one.path.endsWith(end))
      .reduce((sum, one) => sum + gzipSync(one.contents).length, 0);
  return { js: weigh(".js"), css: weigh(".css") };
}
