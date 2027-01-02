/** Writes src/entry (with CSS) and src/bare (behaviour only): one small file for each unit, so that each loads alone. */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { cssOf, fromSrc, src, units } from "./source";

const head = "// Made by scripts/make-entries.ts. Do not edit by hand.\n";
const up = (file: string, depth = 1) => `${"../".repeat(depth)}${fromSrc(file)}`;
const write = (path: string, text: string) => {
  const file = join(src, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, head + text);
};
for (const folder of ["entry", "bare"]) rmSync(join(src, folder), { recursive: true, force: true });
const exports = (files: readonly string[]) =>
  files.map((file) => `export * from "${up(file).replace(/\.tsx?$/, "")}";\n`).join("");
const styles = (files: readonly string[]) =>
  files.map((file) => `import "${up(file)}";\n`).join("");

for (const unit of units) {
  write(`entry/${unit.name}.ts`, styles(cssOf(unit.files)) + exports(unit.files));
  write(`bare/${unit.name}.ts`, exports(unit.files));
}
const kit = `export * from "../core/Kit";\nexport { useKit, usePortal } from "../core/context";\nexport { useWords } from "../words/useWords";\nexport type { Piece, Pieces } from "../core/Bit";\n`;
write("entry/kit.ts", `import "../theme/base.css";\nimport "../core/kit.css";\n${kit}`);
write("bare/kit.ts", kit);
write(
  "entry/theme.ts",
  `export * from "../theme/types";\nexport * from "../theme/make";\nexport * from "../theme/colour";\nexport * from "../theme/colours";\nexport * from "../theme/read";\nexport * from "../theme/brand";\nexport { displayScript } from "../theme/display";\n`,
);
write("entry/looks.ts", `export * from "../theme/looks/index";\n`);
for (const one of ["en", "de", "nl", "fr", "es", "it", "pt", "ar"])
  write(`entry/words/${one}.ts`, `export * from "../../words/${one}";\n`);
console.log(`entries: ${units.length} units`);
