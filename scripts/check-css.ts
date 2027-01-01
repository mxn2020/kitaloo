/** Each unit must bring all CSS it needs: a `data-k` name in its code that is drawn in a file it does not load is a fault. */
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { cssOf, needed, src, units } from "./source";

/** Which files begin a rule with a name. */
const drawn = new Map<string, Set<string>>();
for (const file of globSync(join(src, "**/*.css")))
  for (const hit of readFileSync(file, "utf8").matchAll(
    /^\s*(?::is\()?\[data-k="([\w-]+)"\][^{},>\s]*(?=\s*[,{]|\))/gm,
  )) {
    const name = hit[1] ?? "";
    drawn.set(name, (drawn.get(name) ?? new Set()).add(file));
  }
let faults = 0;
for (const unit of units) {
  const loaded = new Set(cssOf(unit.files));
  const code = [...unit.files, ...needed(unit.files)]
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  const names = new Set(
    [...code.matchAll(/(?:\bk=|data-k=|\bk: |\bbit\(\s*)"([\w-]+)"(?!\])/g)].map(
      (one) => one[1] ?? "",
    ),
  );
  if (/\bVEIL\b/.test(code)) names.add("veil");
  for (const name of names) {
    const files = drawn.get(name);
    if (!files || [...files].some((file) => loaded.has(file))) continue;
    faults++;
    console.error(
      `${unit.name}: "${name}" is drawn in ${[...files].join(", ").replaceAll(src, "")}, which it does not load`,
    );
  }
}
console.log(`css: ${units.length} units, ${faults} faults`);
if (faults) process.exitCode = 1;
