/**
 * Apps lean on names: units, components, props, pieces, data-k names and variables. This compares them with the last
 * list that was kept (scripts/kept.json), so that none goes missing by accident. New names are always welcome.
 * After a release, or when a name goes on purpose and CHANGELOG.md says what to do: npm run keep
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { UnitDoc } from "./make-docs";
import { root } from "./source";

type Kept = Readonly<Record<string, readonly string[]>>;
const folder = join(process.env.KITALOO_PARTS ?? join(root, "public/parts"));
const file = join(root, "scripts/kept.json");
function namesNow(): Kept {
  return Object.fromEntries(
    readdirSync(folder)
      .sort()
      .map((one) => {
        const unit = JSON.parse(readFileSync(join(folder, one), "utf8")) as UnitDoc;
        const names = [
          ...unit.parts.flatMap((part) => [
            `<${part.name}>`,
            ...part.props.map((prop) => `<${part.name} ${prop.name}>`),
          ]),
          ...unit.functions.map((made) => `${made.name}()`),
          ...unit.pieces.map((piece) => `pieces.${piece}`),
          ...unit.names.map((name) => `data-k=${name}`),
          ...unit.variables.map((value) => value.name),
        ];
        return [unit.name, [...new Set(names)].sort()];
      }),
  );
}
const now = namesNow();
if (process.argv.includes("--keep")) {
  writeFileSync(file, `${JSON.stringify(now, null, 1)}\n`);
  console.log(`kept: ${Object.keys(now).length} units`);
} else {
  const kept = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Kept) : {};
  const gone = Object.entries(kept).flatMap(([unit, names]) =>
    names
      // What was listed as a function once may be listed as the component it is.
      .filter(
        (name) => !now[unit]?.includes(name) && !now[unit]?.includes(`<${name.slice(0, -2)}>`),
      )
      .map((name) => `${unit}: ${name} is gone`),
  );
  for (const one of gone) console.error(one);
  const all = Object.values(kept).reduce((sum, names) => sum + names.length, 0);
  console.log(`names: ${all} kept, ${gone.length} gone`);
  if (gone.length) process.exitCode = 1;
}
