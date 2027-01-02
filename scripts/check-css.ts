/** Each unit must bring all CSS it needs: a `data-k` name in its code that is drawn in a file it does not load is a fault. */
import { globSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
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
  const css = [...loaded].map((file) => readFileSync(file, "utf8")).join("\n");
  const code = [...unit.files, ...needed(unit.files)]
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  const names = new Set(
    [...code.matchAll(/(?:\bk=|data-k=|\bk: |\bbit\(\s*)"([\w-]+)"(?!\])/g)].map(
      (one) => one[1] ?? "",
    ),
  );
  for (const name of names) {
    const files = drawn.get(name);
    if (!files || css.includes(`[data-k="${name}"]`)) continue;
    faults++;
    console.error(
      `${unit.name}: "${name}" is drawn in ${[...files].join(", ").replaceAll(src, "")}, which it does not load`,
    );
  }
}
/**
 * Two parts that draw the same name look right alone and ruin each other on one page: `Page` was once centred like the
 * page buttons of a table. Parts that lie in each other may share names: then one brings the other's file along.
 */
const near = (one: string, two: string) =>
  [
    [one, two],
    [two, one],
  ].some(([own = "", other = ""]) =>
    units.some((unit) => unit.folder === dirname(own) && cssOf(unit.files).includes(other)),
  );
for (const [name, set] of drawn) {
  const files = [...set];
  const isOneFamily = files.some((owner) =>
    files.every((file) => dirname(file) === dirname(owner) || near(owner, file)),
  );
  if (isOneFamily) continue;
  faults++;
  console.error(`"${name}" is drawn by strangers: ${files.join(", ").replaceAll(src, "")}`);
}
console.log(`css: ${units.length} units, ${faults} faults`);
if (faults) process.exitCode = 1;
