/** What a visitor of the website loads before anything is to be seen. It may not grow unnoticed. Run after: npm run build */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { root } from "./source";

/** Kilobytes, not packed. */
const MOST = { script: 406, style: 999 };
const site = join(root, "dist/site");
const html = readFileSync(join(site, "index.html"), "utf8");
const files = [
  ...new Set([...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((one) => one[1] ?? "")),
];
const weigh = (end: string) => {
  const bytes = files
    .filter((one) => one.endsWith(end))
    .map((one) => readFileSync(join(site, one)));
  return {
    plain: bytes.reduce((sum, one) => sum + one.length, 0) / 1000,
    packed: bytes.reduce((sum, one) => sum + gzipSync(one).length, 0) / 1000,
  };
};
const script = weigh(".js");
const style = weigh(".css");
console.log(
  `first page: script ${script.plain.toFixed(1)} kB (packed ${script.packed.toFixed(1)}), style ${style.plain.toFixed(1)} kB (packed ${style.packed.toFixed(1)}), ${files.length} files`,
);
if (script.plain > MOST.script || style.plain > MOST.style) {
  console.error(`first page: more than ${MOST.script} kB script or ${MOST.style} kB style`);
  process.exitCode = 1;
}
